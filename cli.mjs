import {readFileSync} from 'node:fs'
import {openTwin} from './twin.mjs'
const twin=openTwin()
try{console.log(JSON.stringify(twin.run(JSON.parse(readFileSync(0,'utf8')))))}
catch(e){console.log(JSON.stringify({error:e.message}));process.exitCode=1}
finally{twin.close()}
