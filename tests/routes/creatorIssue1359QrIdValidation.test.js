process.env.USE_MOCK_DB = 'true';

jest.mock('../../model/qrCode', () => ({ findById: jest.fn() }));
jest.mock('../../middleware/auth', () => ({
    protect: (req, _res, next) => {
        req.user = { id: '655000000000000000000001' };
        next();
    },
    preventContributorWrites: (_req, _res, next) => next(),
}));

const express = require('express');
const request = require('supertest');
const QrCode = require('../../model/qrCode');
const qrRoutes = require('../../routes/qrCode');
const errorHandler = require('../../middleware/errorHandler');
const app = express();
app.use(express.json());
app.use('/services/qr-code-generator', qrRoutes);
app.use(errorHandler);

const endpoints = [
    ['get', '/export'],
    ['patch', ''],
    ['delete', ''],
    ['get', '/analytics'],
];

beforeEach(() => jest.clearAllMocks());

describe('QR resource routes validate ids before persistence', () => {
    test.each(endpoints)('%s /:id%s rejects malformed identifiers before database access', async (method, suffix) => {
        for (const invalidId of ['not-an-id', 'abcdefghijkl', 'z'.repeat(24)]) {
            const response = await request(app)[method](`/services/qr-code-generator/${invalidId}${suffix}`).set('Accept', 'application/json');
            expect(response.status).toBe(400);
            expect(response.body).toEqual({ success: false, message: 'Invalid QR code ID', error: 'Invalid QR code ID' });
        }
        expect(QrCode.findById).not.toHaveBeenCalled();
    });

    test.each(endpoints)('%s /:id%s preserves missing-resource result for a valid identifier', async (method, suffix) => {
        const id = '655000000000000000000002';
        QrCode.findById.mockReturnValue(suffix === '/analytics' ? { lean: jest.fn().mockResolvedValue(null) } : Promise.resolve(null));
        const response = await request(app)[method](`/services/qr-code-generator/${id}${suffix}`).set('Accept', 'application/json');
        expect(response.status).toBe(404);
        expect(QrCode.findById).toHaveBeenCalledWith(id);
    });
});
