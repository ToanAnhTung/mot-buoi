// Cấu hình đóng gói cho Microsoft Store. Bốn giá trị trong ma-dinh-danh.json lấy từ Partner Center, mục Product identity.
const base=require('../package.json').build,id=require('./ma-dinh-danh.json');
module.exports={...base,publish:null,win:{...base.win,target:[{target:'appx',arch:['x64']}]},
  appx:{...id,applicationId:'MotBuoi',backgroundColor:'#0e2a35',languages:['vi-VN'],minVersion:'10.0.17763.0',maxVersionTested:'10.0.26100.0',customExtensionsPath:'cua-hang/khoi-dong.xml',artifactName:'Mot-Buoi-Store.${ext}'}};
