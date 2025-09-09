// configs/encryption.js

export const encode = str => Buffer.from(String(str), 'binary').toString('base64')

export const decode = encStr => Buffer.from(encStr, 'base64').toString('binary')
