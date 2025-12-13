import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../index.js';
import { user, role } from '../db/schema.js';

const JWT_SECRET = process.env.JWT_SECRET || 'gizli_anahtar';

export const register = async (req, res) => {
    try {
        const { ad, soyad, email, password, roleName } = req.body;

        if (!ad || !soyad || !email || !password) {
            return res.status(400).json({ error: 'Ad, soyad, email ve şifre zorunludur.' });
        }

        // 1. E-posta kullanımda mı kontrol et
        const [existingUser] = await db.select().from(user).where(eq(user.email, email));
        if (existingUser) {
            return res.status(409).json({ error: 'Bu e-posta adresi zaten kullanımda.' });
        }

        // 2. Rolü bul (Varsayılan: 'Team Lead' - şemadaki enum kısıtlamasına göre)
        // Not: Gerçek senaryoda belki 'Member' rolü de eklenebilir ama şu an enum ["Admin", "Team Lead"]
        const targetRoleName = roleName || 'Team Lead';
        const [foundRole] = await db.select().from(role).where(eq(role.name, targetRoleName));

        if (!foundRole) {
            return res.status(400).json({ error: `Geçersiz rol: ${targetRoleName}. Lütfen önce rolleri oluşturun (seed).` });
        }

        // 3. Şifreyi hashle
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Kullanıcıyı oluştur
        const [result] = await db.insert(user).values({
            ad,
            soyad,
            email,
            passwordHash: hashedPassword,
            roleId: foundRole.id,
            isActive: true
        });

        res.status(201).json({ message: 'Kullanıcı başarıyla oluşturuldu.', userId: result.insertId });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Kayıt sırasında bir hata oluştu.' });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email ve şifre gereklidir.' });
        }

        // 1. Kullanıcıyı bul
        const [foundUser] = await db.select().from(user).where(eq(user.email, email));
        if (!foundUser) {
            return res.status(401).json({ error: 'Geçersiz email veya şifre.' });
        }

        // 2. Şifreyi doğrula
        const validPassword = await bcrypt.compare(password, foundUser.passwordHash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Geçersiz email veya şifre.' });
        }

        // 3. Rol bilgisini al
        const [userRole] = await db.select().from(role).where(eq(role.id, foundUser.roleId));

        // 4. Token oluştur
        const token = jwt.sign(
            {
                id: foundUser.id,
                email: foundUser.email,
                role: userRole ? userRole.name : null
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // 5. Son giriş tarihini güncelle
        await db.update(user).set({ lastLoginAt: new Date() }).where(eq(user.id, foundUser.id));

        res.json({
            message: 'Giriş başarılı',
            token,
            user: {
                id: foundUser.id,
                ad: foundUser.ad,
                soyad: foundUser.soyad,
                email: foundUser.email,
                role: userRole ? userRole.name : null
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Giriş sırasında hata oluştu.' });
    }
};

export const getProfile = async (req, res) => {
    try {
        // Auth middleware'den gelen user id
        const userId = req.user.id;

        const [currentUser] = await db.select({
            id: user.id,
            ad: user.ad,
            soyad: user.soyad,
            email: user.email,
            roleId: user.roleId,
            isActive: user.isActive,
            createdAt: user.createdAt,
            lastLoginAt: user.lastLoginAt
        })
            .from(user)
            .where(eq(user.id, userId));

        if (!currentUser) {
            return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
        }

        const [userRole] = await db.select().from(role).where(eq(role.id, currentUser.roleId));

        res.json({
            ...currentUser,
            role: userRole ? userRole.name : null
        });

    } catch (error) {
        console.error('Get Profile error:', error);
        res.status(500).json({ error: 'Profil alınırken hata oluştu.' });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { ad, soyad } = req.body;

        if (!ad && !soyad) {
            return res.status(400).json({ error: 'Güncellenecek veri formata uygun değil.' });
        }

        const updateData = {};
        if (ad) updateData.ad = ad;
        if (soyad) updateData.soyad = soyad;
        updateData.updatedAt = new Date();

        await db.update(user)
            .set(updateData)
            .where(eq(user.id, userId));

        res.json({ message: 'Profil başarıyla güncellendi.' });

    } catch (error) {
        console.error('Update Profile error:', error);
        res.status(500).json({ error: 'Profil güncellenirken hata oluştu.' });
    }
};
