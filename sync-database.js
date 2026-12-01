// Loads the shared Sequelize connection to PostgreSQL.
const sequelize = require('./config/db');

// Loads the models and registers their database relationships.
const models = require('./models/associations');

// Connects to PostgreSQL, creates missing tables, and closes the connection → Promise<void>.
async function syncDatabase() {
    try {
        await sequelize.authenticate();  
        console.log('Database connection successful!');

        await sequelize.sync();  

        console.log('All database tables synchronized successfully!');
    } catch (error) {
        console.error('Database synchronization failed:', error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

syncDatabase();