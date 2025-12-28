const express = require("express");
const multer = require("multer");
const File = require("../models/File");
const { requireAuth } = require("../middleware/auth");

const { getS3 } = require("../config/S3");
const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

function safeName(name = "file") {
  return name.replace(/[^\w.\-() ]+/g, "_");
}

function buildKey(userId, originalName) {
  const prefix = (process.env.S3_PREFIX || "uploads").replace(/^\/+|\/+$/g, "");
  return `${prefix}/${userId}/${Date.now()}-${safeName(originalName)}`;
}

router.get("/", requireAuth, async (req, res) => {
  const files = await File.find({ owner: req.user.id }).sort({ createdAt: -1 }).lean();
  res.json({ files });
});

router.post("/upload", requireAuth, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const s3 = getS3();
    const Bucket = process.env.S3_BUCKET;
    const Key = buildKey(req.user.id, req.file.originalname);

    await s3.send(
      new PutObjectCommand({
        Bucket,
        Key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype
        // ACL: "private"  // default is private; keep bucket private
      })
    );

    // NO DB changes: store S3 Key in existing driveFileId field
    const doc = await File.create({
      owner: req.user.id,
      driveFileId: Key, // <-- now it's S3 object key
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: Number(req.file.size || 0)
    });

    res.json({ ok: true, file: doc });
  } catch (e) {
    console.error("UPLOAD_ERR", e);
    res.status(500).json({ error: "Upload failed", details: String(e.message || e) });
  }
});

router.get("/:id/download", requireAuth, async (req, res) => {
  try {
    const doc = await File.findOne({ _id: req.params.id, owner: req.user.id });
    if (!doc) return res.status(404).json({ error: "File not found" });

    const s3 = getS3();
    const Bucket = process.env.S3_BUCKET;
    const Key = doc.driveFileId; // <-- S3 key

    const out = await s3.send(new GetObjectCommand({ Bucket, Key }));

    const safe = encodeURIComponent(doc.originalName || "file");
    res.setHeader("Content-Type", doc.mimeType || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${safe}"`);

    // out.Body is a stream in Node
    out.Body.on("error", () => res.status(500).end("Stream error"));
    out.Body.pipe(res);
  } catch (e) {
    console.error("DOWNLOAD_ERR", e);
    res.status(500).json({ error: "Download failed", details: String(e.message || e) });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const doc = await File.findOne({ _id: req.params.id, owner: req.user.id });
    if (!doc) return res.status(404).json({ error: "File not found" });

    const s3 = getS3();
    const Bucket = process.env.S3_BUCKET;
    const Key = doc.driveFileId;

    await s3.send(new DeleteObjectCommand({ Bucket, Key }));
    await doc.deleteOne();

    res.json({ ok: true });
  } catch (e) {
    console.error("DELETE_ERR", e);
    res.status(500).json({ error: "Delete failed", details: String(e.message || e) });
  }
});

module.exports = router;
