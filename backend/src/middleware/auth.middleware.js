import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // Beklenen format: "Bearer <token>"
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Erişim reddedildi. Token bulunamadı.' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'gizli_anahtar', (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Geçersiz token.' });
        }
        // Token doğrulandı, kullanıcı bilgisini request'e ekle
        req.user = user;
        next();
    });
};

// Rol tabanlı yetkilendirme middleware'i
export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Bu işlem için yetkiniz yok.' });
        }
        next();
    };
};
