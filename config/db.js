// Loads the settings from the local .env file.
require('dotenv').config();
// Loads Sequelize to configure the PostgreSQL connection.
const { Sequelize } = require('sequelize');

// Creates the shared PostgreSQL connection using the database settings in .env.
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),

        dialect: 'postgres',

        logging: false
    }
);

module.exports = sequelize;
