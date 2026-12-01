// Loads Sequelize’s data types for defining model columns.
const { DataTypes } = require('sequelize');
// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('../config/db');

// Defines a skill a student offers and their proficiency level.
const UserSkill = sequelize.define('UserSkill', {
    user_skill_id: {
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

    level: {
        type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'),
        allowNull: false
    }
}, {
    tableName: 'user_skills',
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ['user_id', 'skill_id']
        }
    ]
});

module.exports = UserSkill;
