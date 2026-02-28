// backend/utils/sandbox.js
const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
    connectionString: process.env.POSTGRES_URL,
    ssl: process.env.POSTGRES_URL.includes('sslmode=require') || process.env.POSTGRES_URL.includes('verify-full') 
        ? { rejectUnauthorized: false } 
        : false
});

async function executeSandboxQuery(sessionId, assignment, userQuery) {
    const schemaName = `workspace_${sessionId.replace(/-/g, '_')}`; 
    const client = await pool.connect();

    try {
        await client.query(`CREATE SCHEMA "${schemaName}";`);
        await client.query(`SET search_path TO "${schemaName}";`);
        for (const table of assignment.sampleTables) {
 
            const columnsDef = table.columns
                .map(col => `"${col.columnName}" ${col.dataType}`)
                .join(', ');
            
            await client.query(`CREATE TABLE "${table.tableName}" (${columnsDef});`);

            // 3. Insert row data using Parameterized Queries ($1, $2...)
            // This is safer and avoids all "syntax error near ," issues with values
            if (table.rows && table.rows.length > 0) {
                const colNames = table.columns.map(col => `"${col.columnName}"`).join(', ');
                const placeholders = table.columns.map((_, i) => `$${i + 1}`).join(', ');
                
                const insertQuery = `INSERT INTO "${table.tableName}" (${colNames}) VALUES (${placeholders})`

                for (const row of table.rows) {
                    const values = table.columns.map(col => {
                        const val = row[col.columnName];
                        return (val === undefined) ? null : val
                    });
                    
                    await client.query(insertQuery, values)
                }
            }
        }

        // 4. Execute user's query
        // Note: We don't parameterize userQuery because it's arbitrary SQL code
        const result = await client.query(userQuery);
        
        return { 
            success: true, 
            data: result.rows, 
            fields: result.fields ? result.fields.map(f => f.name) : []
        };

    } catch (error) {
        return { 
            success: false, 
            error: error.message 
        };
    } finally {
        try {
            await client.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE;`)
        } catch (cleanupError) {
            console.error(`Failed to cleanup schema ${schemaName}:`, cleanupError)
        }
        client.release();
    }
}

module.exports = { executeSandboxQuery };