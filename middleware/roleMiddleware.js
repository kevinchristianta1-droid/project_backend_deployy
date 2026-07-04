module.exports = (...roles) => {
    return (req, res, next) => {
        // Belum login
        if (!req.user) {
            return res.redirect("/auth/login");
        }

        // Role tidak sesuai
        if (!roles.includes(req.user.role)) {
            return res.status(403).send("Access Denied");
        }

        next();
    };
};