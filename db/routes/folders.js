import db from "#db/client";
import express from "express";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const result = await db.query(`SELECT * FROM folders`);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to retrieve folders",
    });
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(
      `
      SELECT 
        folders.id,
        folders.name,
        json_agg(files.*) AS files
      FROM folders
      LEFT JOIN files 
        ON folders.id = files.folder_id
      WHERE folders.id = $1
      GROUP BY folders.id, folders.name;
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Folder not found" });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to retrieve folder" });
  }
});

router.post("/:id/files", async (req, res) => {
  const folderId = req.params.id;

  if (!req.body) {
    return res.status(400).json({ error: "Request body is required" });
  }

  const { name, size } = req.body;

  if (!name || !size) {
    return res
      .status(400)
      .json({ error: "Missing required fields: name and size" });
  }

  try {
    const folderResult = await db.query("SELECT * FROM folders WHERE id = $1", [
      folderId,
    ]);
    const folder = folderResult.rows[0];

    if (!folder) {
      return res.status(404).json({ error: "Folder does not exist." });
    }

    const fileResult = await db.query(
      `INSERT INTO files (name, size, folder_id)
            VALUES ($1, $2, $3)
            RETURNING *`,
      [name, size, folderId]
    );

    res.status(201).json(fileResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create file" });
  }
});

export default router;
