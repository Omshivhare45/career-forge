const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const { optionalProtect } = require('../middleware/authMiddleware');
const AudienceBrowser = require('../models/AudienceBrowser');

router.post('/audience', optionalProtect, async (req, res, next) => {
    const { browserId, kind } = req.body || {};

    if (
        !['guest', 'viewer'].includes(kind) ||
        typeof browserId !== 'string' ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(browserId)
    ) {
        return res.sendStatus(400);
    }

    if (kind === 'guest' && req.user) return res.sendStatus(204);

    try {
        const ip = req.ip;
        const userAgent = (
            req.get('user-agent') || 'unknown'
        ).slice(0, 512);
        const botPattern = /bot|crawler|spider|slurp|headless|lighthouse|preview/i;
        const isBot = botPattern.test(userAgent);
        const secret = process.env.IP_HASH_SECRET || process.env.JWT_SECRET;
        const ipHash = secret
            ? crypto.createHmac('sha256', secret).update(ip || 'unknown').digest('hex')
            : undefined;
        const update = {
            $set: {
                [kind]: true,
                ipHash,
                userAgent,
                isBot,
                lastSeenAt: new Date()
            },
            $inc: {
                requestCount: 1
            }
        };

        await AudienceBrowser.updateOne(
            { _id: browserId.toLowerCase() },
            update,
            { upsert: true }
        );

        res.sendStatus(204);

    } catch (error) {
        next(error);
    }
});

module.exports = router;