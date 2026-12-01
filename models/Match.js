// Loads Sequelize’s data types for defining model columns.
const { DataTypes } = require('sequelize');
// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('../config/db');

// Defines a skill-swap match, including both users, the skills they exchange, and its status.
const Match = sequelize.define('Match', {
    match_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    requester_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'user_id'
        }
    },

    partner_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'user_id'
        }
    },

    requested_skill_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'skills',
            key: 'skill_id'
        }
    },

    offered_skill_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'skills',
            key: 'skill_id'
        }
    },

    status: {
        type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
        allowNull: false,
        defaultValue: 'pending'
    },

    created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'matches',
    timestamps: false
});

module.exports = Match;
