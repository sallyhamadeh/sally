// Loads Sequelize’s data types for defining model columns.
const { DataTypes } = require('sequelize');
// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('../config/db');

// Defines a shared catalog skill and records its creator when known.
const Skill = sequelize.define('Skill', {
    skill_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    name: {
        type: DataTypes.STRING(80),
        allowNull: false
    },

    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    creator_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'user_id'
        },
        onDelete: 'SET NULL'
    }
}, {
    tableName: 'skills',
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: [
                sequelize.fn('LOWER', sequelize.col('name'))
            ]
        }
    ]
});

module.exports = Skill;
