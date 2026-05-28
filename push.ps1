git init
git config user.email "budagbogor@gmail.com"
git config user.name "budagbogor"
git add -A
git commit -m "feat: tambahkan fitur login super admin, filter lingkup dan menu pengaturan baru"
git remote remove origin
git remote add origin https://github.com/budagbogor/MOBENG-COCKPIT-2.git
git branch -M main
git push -f -u origin main
