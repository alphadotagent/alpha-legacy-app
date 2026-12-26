import {copyFileSync} from 'node:fs'
copyFileSync('node_modules/exceljs/dist/exceljs.min.js','public/excel.js')
copyFileSync('node_modules/exceljs/LICENSE','public/excel-license.txt')
