import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface Req {
  method?: string;
  body?: unknown;
}
interface Res {
  status(code: number): {
    json(payload: unknown): void;
    end(): void;
  };
}

// Vercel serverless endpoint: permanently deletes a Cloudinary asset.
// The Cloudinary API secret lives only here — never in the browser.
export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = (req.body ?? {}) as { public_id?: unknown };
  const publicId = typeof body.public_id === 'string' ? body.public_id : '';

  if (!publicId) {
    res.status(400).json({ error: 'public_id is required' });
    return;
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    if (result.result === 'ok' || result.result === 'not found') {
      res.status(200).json({ ok: true });
      return;
    }
    res.status(500).json({ error: `Cloudinary deletion failed: ${result.result}` });
  } catch {
    res.status(500).json({ error: 'Cloudinary deletion failed' });
  }
}