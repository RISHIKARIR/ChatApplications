import { DataTypes } from "sequelize";
import { seq } from "../db/db.js";



export const payment = seq.define("payment",{

    id : {
        type : DataTypes.INTEGER,
        allowNull : false,
        primaryKey : true,
        autoIncrement : true
    },
    userId : {
        type : DataTypes.INTEGER,
        allowNull : false,
    },
    orderId : {
        type : DataTypes.STRING,
        unique : true,
    },
    paymentId : {
        type : DataTypes.STRING,
        unique : true,
        allowNull : true
    },
    amount : {
        type : DataTypes.INTEGER,
        allowNull : false
    },
    status : {
        type : DataTypes.STRING,
        defaultValue : "created"
    }


},{tableName : "payment"})