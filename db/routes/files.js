import db from "#db/client";
import express from "express";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const result = await db.query(`
        SELECT files.*, folders.name AS folder_name FROM files JOIN folders ON files.folder_id = folders.id
    `);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to retrieve files" });
  }
});

export default router;
