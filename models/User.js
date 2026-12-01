// Loads Sequelize’s data types for defining model columns.
const { DataTypes } = require('sequelize');
// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('../config/db');

// Defines a student account and excludes its password hash from ordinary queries.
const User = sequelize.define('User', {
    user_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },

    email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true
    },

    password_hash: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'users',
    createdAt: 'created_at',
    updatedAt: false,
    defaultScope: {
        attributes: { exclude: ['password_hash'] }
    }
});

module.exports = User;
