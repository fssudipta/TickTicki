import arcjet, { tokenBucket, shield, detectBot } from "@arcjet/node";
import "dotenv/config";
import { token } from "morgan";

//init arcjet

export const aj = arcjet({
    key: process.env.ARCJET_KEY,
    characteristics: ["ip.src"],
    rules: [
        //shield protects application from common attacks like SQL injection, XSS, CSRF attacks
        shield({mode:"LIVE"}),
        detectBot({
            mode:"LIVE",
            //block all bots except search engines
            allow:[
                "CATEGORY:SEARCH_ENGINE"
            ]
        }),
        tokenBucket({
            mode:"LIVE",
            refillRate: 25,
            interval: 40,
            capacity: 100
        })
    ]
})