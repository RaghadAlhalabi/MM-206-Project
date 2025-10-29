Admin app notes (Task 5)

How to run locally
- Serve the project over HTTP to avoid file:// issues.
	- Python: `python -m http.server 8080` then open http://localhost:8080/admin_app.html
	- Node: `npx serve -l 8080` then open http://localhost:8080/admin_app.html
- Or use VS Code Live Server on admin_app.html

Login credentials
- Email: augustus.gloop@sukkergris.no
- Password: laffytaffy

Test flow
1. Open the admin app and log in (success banner should appear).
2. Click Products on the dashboard.
3. Create a product using the "New product" button (fill heading, catid, price, optional fields, image file).
4. Edit the newly created product (change price/discount) and save.
5. Delete the product; confirm the prompt.
6. Try editing/deleting a product you did not create → you should see a red banner: "You can only modify products you created."

Key files
- modules/api_service.js — admin login + product CRUD
- modules/utils.js — request helper with error metadata
- modules/models.js — Product/Category mapping
- modules/admin_app/views/admin_product_views.js — views (login, dashboard, products list, product form)
- modules/admin_app/admin_main.js — SPA controller wiring
- modules/msg_handler.js & error_handler.js — user-facing messages