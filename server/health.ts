import {dispatch,reply,read} from './store'
import models from '../src/products.json'
import rivals from '../src/baseline.json'
import {local,ranking,type Rival} from '../src/market'
export default dispatch({async GET(){
 await read('staging/healthcheck.json',null)
 const demo=local(models.find(x=>x.sku==='TL-146')!,'run')
 return reply({application:'Content Studio',environment:process.env.VERCEL_ENV||'local',storage:'ready',catalog:models.length,competitors:rivals.length,matching:ranking(demo,rivals as Rival[]).length>0})
}})
