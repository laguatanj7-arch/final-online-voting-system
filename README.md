# Final Voting React Frontend

React frontend ito para sa PHP backend sa `FINAL VOTING SYSTEM/bscs3b`.

## Backend URL

Default API base URL:

```txt
http://localhost/FINAL%20VOTING%20SYSTEM/bscs3b
```

Kung iba ang backend path mo, gumawa ng `.env` file sa project root:

```txt
VITE_API_BASE_URL=http://localhost/FINAL%20VOTING%20SYSTEM/bscs3b
```

## Run

```bash
npm install
npm run dev
```

Kung naka-block ang npm sa PowerShell, gamitin:

```bash
npm.cmd install
npm.cmd run dev
```

## Pages

- `#/login` - login page
- `#/register` - register page
- `#/voter` - voter election and voting page
- `#/voter/history` - voter vote history
- `#/voter/profile` - voter profile update
- `#/admin` - admin dashboard
- `#/admin/elections` - create and list elections
- `#/admin/candidates` - add and list candidates
- `#/admin/reports` - vote count, turnout, and vote records
