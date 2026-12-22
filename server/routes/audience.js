const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const { optionalProtect } = require('../middleware/authMiddleware');
const AudienceBrowser = require('../models/AudienceBrowser');

router.post('/audience', optionalProtect, async (req, res, next) => {
    const { browserId, kind } = req.body || {};

    if (
        kind !== 'guest' ||
        typeof browserId !== 'string' ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(browserId)
    ) {
        return res.sendStatus(400);
    }

    if (req.user) return res.sendStatus(204);

    try {
        const ip = req.ip;

        const ipHash = crypto
            .createHmac('sha256', process.env.IP_HASH_SECRET)
            .update(ip)
            .digest('hex');

        const userAgent = (
            req.get('user-agent') || 'unknown'
        ).slice(0, 512);

        await AudienceBrowser.updateOne(
            { _id: browserId.toLowerCase() },
            {
                $set: {
                    guest: true,
                    ipHash,
                    userAgent
                },
                $inc: {
                    requestCount: 1
                }
            },
            { upsert: true }
        );

        res.sendStatus(204);

    } catch (error) {
        next(error);
    }
});

module.exports = router;