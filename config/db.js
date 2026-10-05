require('dotenv').config();
const {Sequelize} = require('sequelize')


const sequelize = new Sequelize (
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        HOST: process.env.DB_HOST,
        PORT: process.env.DB_PORT,
        dialect:'postgres',
        logging:false
    }
);

module.exports = sequelize;
