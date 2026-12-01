// Loads Sequelize’s data types for defining model columns.
const { DataTypes } = require('sequelize');
// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('../config/db');

// Defines a session for a match, including when it takes place, its status, and optional notes.
const Session = sequelize.define('Session', {
    session_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    match_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'matches',
            key: 'match_id'
        },
        onDelete: 'CASCADE'
    },

    session_date: {
        type: DataTypes.DATE,
        allowNull: false
    },

    status: {
        type: DataTypes.ENUM('scheduled', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'scheduled'
    },

    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'sessions',
    timestamps: false
});

module.exports = Session;
