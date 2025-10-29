import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  // TODO
  const folders = [
    { name: "Documents" },
    { name: "Pictures" },
    { name: "Downloads" },
  ];

  for (const folder of folders) {
    const result = await db.query(
      "INSERT INTO folders (name) VALUES ($1) RETURNING *",
      [folder.name]
    );

    const insertedFolder = result.rows[0];
    console.log("Created folder:", insertedFolder);

    for (let i = 0; i < 5; i++) {
      const fileName = `File ${i + 1}`;
      const size = 10 + i;
      const fileResult = await db.query(
        "INSERT INTO files (name, size, folder_id) VALUES ($1, $2, $3) RETURNING *",
        [fileName, size, insertedFolder.id]
      );

      console.log("Created file:", fileResult.rows[0]);
    }
  }
}
