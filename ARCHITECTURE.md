# Mihulish multi-guild bot — Architecture

npm start launches src/index.js. Command metadata and prefix parsing live in src/commands.js and src/prefix.js. src/database.js handles SQLite persistence. src/farm-detect.js and src/tickets.js implement feature-specific behavior. updates/latest.json supplies release text.
