import jwt from 'jsonwebtoken'; import { env } from '../config.js';
export type TokenPayload={userId:string,email:string};
export const signAccess=(p:TokenPayload)=>jwt.sign(p,env.JWT_ACCESS_SECRET,{expiresIn:'15m'});
export const signRefresh=(p:TokenPayload)=>jwt.sign(p,env.JWT_REFRESH_SECRET,{expiresIn:'30d'});
export const verifyAccess=(t:string)=>jwt.verify(t,env.JWT_ACCESS_SECRET) as TokenPayload;
