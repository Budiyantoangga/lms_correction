// lmsCorrection.js

const express = require("express");
const oracledb = require("oracledb");

// ✅ aktifkan Thick mode dengan Instant Client
// ganti path sesuai lokasi instantclient kamu
oracledb.initOracleClient({ libDir: "/opt/oracle/instantclient_21_19" });

const app = express();
app.use(express.json());

const dbConfig = {
  user: "jabs_appl",
  password: "jabs_appl",
  connectString: "192.168.4.117:1521/jabsdb"
};

// endpoint test
app.post("/api/correction", async (req, res) => {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);

    const body = req.body;
    console.log("👉 Request Accepted:", body);

    const result = await connection.execute(
      `
      SELECT FSD_ID, AL_CAT_ID, SITE_ID
      FROM FL_SCH_DAILY
      WHERE FSD_NO = :fsd_no
        AND TRUNC(FSD_SCH_TIME) = TO_DATE(:fsd_time, 'DD-MM-YYYY')
      `,
      {
        fsd_no: body.pFSD_NO,
        fsd_time: body.pFSD_SCH_TIME
      },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    console.log("👉 Hasil query:", result.rows);

    if (result.rows && result.rows.length > 0) {
      const row = result.rows[0];
      body.pFSD_ID = row.FSD_ID;
      body.pAL_CAT_ID = row.AL_CAT_ID;
      body.pSITE_ID = row.SITE_ID;
      body.pFROM_JCC_SCH = "Y";
    } else {
      body.pFROM_JCC_SCH = "N";
    }

    res.json({
      success: true,
      message: "Data ssuccessfully retrieved",
      data: body
    });

  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ success: false, message: "Error", error: err.message });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error("❌ Error close connection:", err);
      }
    }
  }
});

app.listen(3000, () => {
  console.log("✅ Server running on port 3000");
});
