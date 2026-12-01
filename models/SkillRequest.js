// Loads Sequelize’s data types for defining model columns.
const { DataTypes } = require('sequelize');
// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('../config/db');

// Defines the skill a student wants to learn and the status of that request.
const SkillRequest = sequelize.define('SkillRequest', {
    request_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'user_id'
        },
        onDelete: 'CASCADE'
    },

    skill_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'skills',
            key: 'skill_id'
        }
    },

    learning_goal: {
        type: DataTypes.STRING(500),
        allowNull: true
    },

    matched_match_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'matches',
            key: 'match_id'
        },
        onDelete: 'SET NULL'
    },

    status: {
        type: DataTypes.ENUM('active', 'matched', 'cancelled'),
        allowNull: false,
        defaultValue: 'active'
    },

    created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'skill_requests',
    timestamps: false,
    defaultScope: {
        attributes: { exclude: ['learning_goal', 'matched_match_id'] }
    },
    indexes: [
        {
            name: 'skill_requests_matched_match_user_idx',
            fields: ['matched_match_id', 'user_id']
        },
        {
            unique: true,
            fields: ['user_id', 'skill_id'],
            where: {
                status: ['active', 'matched']
            }
        }
    ]
});

module.exports = SkillRequest;
