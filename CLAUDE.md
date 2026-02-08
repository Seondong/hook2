# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is an e-commerce data utilities project that provides query functions for a SQLite database. The project uses TypeScript.

## Database Schema

The SQLite database contains tables for a complete e-commerce system including:

- customers, addresses, customer_segments, customer_activity_log
- products, categories, inventory, warehouses
- orders, order_items
- reviews
- promotions

See `schema.ts` for the complete database schema definition.

## Project Structure

- `src/main.ts` - Entry point (currently minimal implementation)
- `src/schema.ts` - Database schema creation functions
- `src/queries/` - Directory containing all query modules:
  - `customer_queries.ts` - Customer-related queries
  - `product_queries.ts` - Product catalog queries
  - `order_queries.ts` - Order management queries
  - `analytics_queries.ts` - Analytics and reporting queries
  - `inventory_queries.ts` - Inventory management queries
  - `promotion_queries.ts` - Promotion queries
  - `review_queries.ts` - Product review queries
  - `shipping_queries.ts` - Shipping queries

## Development Commands

```bash
# Install dependencies
npm run setup
```

## Working with Queries

All query functions return Promises and follow these patterns:

- Single record queries use `db.get()`
- Multiple record queries use `db.all()`
- Use parameterized queries to prevent SQL injection
- Handle errors by rejecting the Promise

Example query pattern:

```typescript
export function getCustomerByEmail(db: Database, email: string): Promise<any> {
  const query = `SELECT * FROM customers WHERE email = ?`;
  return new Promise((resolve, reject) => {
    db.get(query, [email], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}
```

## Hook System Learnings

### Exit Codes
- `exit(0)` = Allow the tool to proceed
- `exit(2)` = Block the tool with error message
- `exit(1)` = Hook error (does not block, treated as hook failure)
- stderr messages are shown to Claude when blocking

### Hook Input (stdin)
- JSON object with `tool_input` containing tool parameters
- `tool_input.file_path` — file path for Read/Write/Edit tools
- `tool_input.content` / `tool_input.new_string` — content for Write/Edit tools
- `tool_response` — available in PostToolUse hooks (includes `filePath`, `success`)
- `tool_name` — name of the tool being invoked

### Settings.json Structure
- `PreToolUse` — runs BEFORE tool execution (can block with exit 2)
- `PostToolUse` — runs AFTER tool execution (typically exit 0)
- `matcher` — regex pattern for tool names (e.g., `"Write|Edit|MultiEdit"`, `"Read"`, `"*"`)

### Active Hooks in This Project
- `hooks/read_hook.js` — PreToolUse: blocks reading `.env` files
- `hooks/query_hook.js` — PreToolUse: uses Claude Agent SDK to detect duplicate queries in `src/queries/`
- `hooks/tsc.js` — PostToolUse: runs TypeScript type checking after edits
- `hooks/log_hook.js` — PostToolUse: logs file changes with stats to `changes.log`

### Debugging Tips
- Use `jq . > debug.json` as a hook to inspect stdin payload
- Test hooks manually: `echo '{"tool_input":{"file_path":"test.env"}}' | node hooks/read_hook.js`
- Check `pre-log.json` / `post-log.json` for raw hook payloads (configured in settings)

## Critical Guidance

- Critical: All database queries must be written in the ./src/queries dir
