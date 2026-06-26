require("dotenv").config();

const { Sequelize } = require("sequelize");

console.log("SERVER:", process.env.MSSQL_SERVER);
console.log("INSTANCE:", process.env.MSSQL_INSTANCE);
console.log("DB:", process.env.MSSQL_DB);
console.log("AUTH: Windows Authentication (Trusted Connection)");

const sequelize = new Sequelize(
  process.env.MSSQL_DB, // database name
  null,                  // username (null for Windows Auth)
  null,                  // password (null for Windows Auth)
  {
    dialect: "mssql",
    dialectModule: require("msnodesqlv8/lib/sequelize"),
    host: process.env.MSSQL_SERVER,
    dialectOptions: {
      options: {
        instanceName: process.env.MSSQL_INSTANCE,
        trustedConnection: true,
        trustServerCertificate: true,
        encrypt: false,
        driver: "ODBC Driver 17 for SQL Server"
      }
    },
    logging: false
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ SQL Server Connected (Windows Auth)");
  } catch (err) {
    console.error("❌ SQL Server Connection Failed:", err.message);
    console.error(err);
  }
};

module.exports = { sequelize, connectDB };