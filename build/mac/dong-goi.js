// Cấu hình đóng gói cho Mac. Tên bên trong app (productName) phải không dấu: Electron tìm tiến trình phụ theo tên này,
// có dấu tiếng Việt thì app sập ngay khi mở. Tên người dùng thấy ở Finder và Dock là executableName.
const base=require('../../package.json').build;
module.exports={...base,productName:'MotBuoi',
  mac:{target:[{target:'dmg',arch:['universal']}],icon:'build/icon-mac.png',category:'public.app-category.productivity',electronLanguages:['vi','en-US'],
    executableName:'Một buổi',extendInfo:{CFBundleDevelopmentRegion:'vi',CFBundleDisplayName:'Một buổi'},
    extraResources:['vi','en'].map(l=>({from:'build/mac/InfoPlist.strings',to:l+'.lproj/InfoPlist.strings'})),
    identity:'-',hardenedRuntime:false}, // ký tạm: chip Apple không chạy app hoàn toàn chưa ký
  dmg:{title:'Một buổi',artifactName:'Mot-Buoi-Mac.${ext}'}};
