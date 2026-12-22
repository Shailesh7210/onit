import express from 'express';
import crypto from 'crypto';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { dataUrl, fileName = 'upload', folder = 'onit_services' } = req.body;
    if (!dataUrl) {
      return res.status(400).json({ error: 'File dataUrl is required' });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (!cloudName || !apiKey || !apiSecret) {
      return res.json({
        url: '',
        fileName,
        mode: 'env-pending',
      });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

    const form = new URLSearchParams();
    form.append('file', dataUrl);
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', folder);
    form.append('signature', signature);

    const resp = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
      method: 'POST',
      body: form,
    });
    const json = await resp.json();
    if (!resp.ok) {
      return res.status(400).json({ error: json.error?.message || 'Cloudinary upload failed' });
    }

    return res.json({
      url: json.secure_url,
      publicId: json.public_id,
      fileName,
      mode: 'cloudinary',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
