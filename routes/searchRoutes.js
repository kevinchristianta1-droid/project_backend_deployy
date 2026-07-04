const express = require("express");
const router = express.Router();
const db = require("../config/firebase");


router.get("/", async (req, res) => {

    const keyword = req.query.keyword.toLowerCase().trim();

    
    // PASIEN
    

    let snapshot = await db.collection("patients").get();

    for(const doc of snapshot.docs){

        const data = doc.data();

        if(data.name &&
           data.name.toLowerCase().includes(keyword)){

            return res.redirect("/patients");
        }

    }

    
    // DOKTER
    

    snapshot = await db.collection("doctors").get();

    for(const doc of snapshot.docs){

        const data = doc.data();

        if(data.name &&
           data.name.toLowerCase().includes(keyword)){

            return res.redirect("/doctors");
        }

    }

    
    // KONSULTASI
    
    snapshot = await db.collection("appointments").get();

    for(const doc of snapshot.docs){

        const data = doc.data();

        if(data.patientName &&
           data.patientName.toLowerCase().includes(keyword)){

            return res.redirect("/appointments");
        }

    }

        // REKAM MEDIS
    
    snapshot = await db.collection("medical_records").get();

    for(const doc of snapshot.docs){

        const data = doc.data();

        if(data.patientName &&
           data.patientName.toLowerCase().includes(keyword)){

            return res.redirect("/records");
        }

    }

  
    // RESEP
  
    snapshot = await db.collection("prescriptions").get();

    for(const doc of snapshot.docs){

        const data = doc.data();

        if(data.patientName &&
           data.patientName.toLowerCase().includes(keyword)){

            return res.redirect("/prescriptions");
        }

    }

    res.send("<h2>Data tidak ditemukan.</h2>");

});

module.exports = router;