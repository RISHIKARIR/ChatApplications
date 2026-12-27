import { DataTypes } from "sequelize";
import { seq } from "../db/db.js";
import { conversation } from "./conversation.js";

 const createUser = seq.define(
  "user_table",
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },

    Profile_img: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },
    google_id : {
      type : DataTypes.TEXT,
      allowNull : true,
      unique : true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    gamerTag : {
      type : DataTypes.STRING,
      allowNull : true,
      unique : true
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    refreshtoken: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isPremium: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },

  { tableName: "user_table" },
);


const authTable = seq.define("authorization",{
user_id : {
  type : DataTypes.INTEGER,
  allowNull : false,
  references : {
    model : 'user_table',
    key : 'id'
  }    
},
refreshtoken : {
  type : DataTypes.STRING,
  allowNull : false,
},
private_session : {
  type : DataTypes.BOOLEAN,
  defaultValue : false
}

})




export {createUser,authTable }