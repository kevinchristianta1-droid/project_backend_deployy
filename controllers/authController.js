const db = require("../config/firebase");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ======================
// HALAMAN LOGIN
// ======================
exports.showLogin = (req, res) => {
    res.render("auth/login");
};

// ======================
// HALAMAN REGISTER
// ======================
exports.showRegister = (req, res) => {
    res.render("auth/register");
};

// ======================
// REGISTER
// ======================
exports.register = async (req, res) => {

    try {

        const { name, email, password, role } = req.body;

        const userCheck = await db.collection("users")
            .where("email", "==", email)
            .get();

        if (!userCheck.empty) {
            return res.send("Email sudah digunakan.");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.collection("users").add({
            name,
            email,
            password: hashedPassword,
            role,
            createdAt: new Date()
        });

        if (role === "doctor") {

            await db.collection("doctors").add({
                name,
                email
            });

        }

        if (role === "patient") {

            await db.collection("patients").add({
                name,
                email
            });

        }

        res.redirect("/auth/login");

    } catch (err) {

        console.log(err);
        res.send(err.message);

    }

};

// ======================
// LOGIN
// ======================
exports.login = async (req, res) => {

    try {

        const { email, password } = req.body;

        const snapshot = await db.collection("users")
            .where("email", "==", email)
            .limit(1)
            .get();

        if (snapshot.empty) {
            return res.send("User tidak ditemukan.");
        }

        const doc = snapshot.docs[0];

        const user = {
            id: doc.id,
            ...doc.data()
        };

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.send("Password salah.");
        }

        const token = jwt.sign(
            {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000
        });

        if (user.role === "admin") {
            return res.redirect("/dashboard/admin");
        }

        if (user.role === "doctor") {
            return res.redirect("/dashboard/doctor");
        }

        if (user.role === "patient") {
            return res.redirect("/dashboard/patient");
        }

        return res.redirect("/");

    } catch (err) {

        console.log(err);
        res.send(err.message);

    }

};

// ======================
// LOGOUT
// ======================
exports.logout = (req, res) => {

    res.clearCookie("token");

    res.redirect("/auth/login");

};