import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';

/**
 * Authentication Controller
 * Handles user registration, login, and profile management
 */

/**
 * @route   POST /api/auth/register
 */
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }
        const user = await User.create({ name, email, password });
        const token = generateToken(user._id);
        res.status(201).json({
            success: true,
            data: { user: { id: user._id, name: user.name, email: user.email }, token }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * @route   POST /api/auth/login
 */
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide credentials' });
        }
        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        const token = generateToken(user._id);
        res.status(200).json({
            success: true,
            data: { user: { id: user._id, name: user.name, email: user.email }, token }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * @route   POST /api/auth/social-login
 */
export const socialLogin = async (req, res) => {
    try {
        const { name, email, socialId, provider } = req.body;
        if (!email || !socialId || !provider) {
            return res.status(400).json({ success: false, message: 'Missing credentials' });
        }
        let user = await User.findOne({ $or: [{ email }, { [`${provider}Id`]: socialId }] });
        if (!user) {
            user = await User.create({
                name,
                email,
                [`${provider}Id`]: socialId,
                password: Math.random().toString(36).slice(-12),
            });
        } else if (!user[`${provider}Id`]) {
            user[`${provider}Id`] = socialId;
            await user.save();
        }
        const token = generateToken(user._id);
        res.status(200).json({
            success: true,
            data: { user: { id: user._id, name: user.name, email: user.email }, token }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * @route   GET /api/auth/google
 */
export const googleLogin = (req, res) => {
    const client_id = process.env.GOOGLE_CLIENT_ID;
    const redirect_uri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3555/api/auth/google/callback';

    if (!client_id) {
        return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5176'}/login?error=google_config_missing`);
    }

    const scope = ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email'].join(' ');
    const params = new URLSearchParams({ client_id, redirect_uri, response_type: 'code', scope, access_type: 'offline', prompt: 'select_account' });
    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
};

/**
 * @route   GET /api/auth/google/callback
 */
export const googleCallback = async (req, res) => {
    const { code } = req.query;
    const frontend_url = process.env.FRONTEND_URL || 'http://localhost:5176';

    if (!code) return res.redirect(`${frontend_url}/login?error=no_code`);

    try {
        const client_id = process.env.GOOGLE_CLIENT_ID;
        const client_secret = process.env.GOOGLE_CLIENT_SECRET;
        const redirect_uri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3555/api/auth/google/callback';

        const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ code, client_id, client_secret, redirect_uri, grant_type: 'authorization_code' }),
        });

        const tokens = await tokenResponse.json();
        if (!tokens.access_token) return res.redirect(`${frontend_url}/login?error=token_exchange_failed`);

        const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
        });

        const profile = await profileResponse.json();
        if (!profile.email) return res.redirect(`${frontend_url}/login?error=profile_fetch_failed`);

        let user = await User.findOne({ email: profile.email });
        if (!user) {
            user = await User.create({
                name: profile.name || 'Scholar',
                email: profile.email,
                googleId: profile.sub,
                password: Math.random().toString(36).slice(-12),
            });
        } else if (!user.googleId) {
            user.googleId = profile.sub;
            await user.save();
        }

        const token = generateToken(user._id);
        const userData = encodeURIComponent(JSON.stringify({ id: user._id, name: user.name, email: user.email }));
        res.redirect(`${frontend_url}/login?token=${token}&user=${userData}`);
    } catch (error) {
        res.redirect(`${frontend_url}/login?error=callback_error`);
    }
};

/**
 * @route   GET /api/auth/me
 */
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('books');
        res.status(200).json({
            success: true,
            data: { user: { id: user._id, name: user.name, email: user.email, books: user.books, createdAt: user.createdAt } }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * @route   PUT /api/auth/update
 */
export const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body;
        const user = await User.findById(req.user._id);
        if (name) user.name = name;
        if (email) user.email = email;
        await user.save();
        res.status(200).json({
            success: true,
            data: { user: { id: user._id, name: user.name, email: user.email } }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
