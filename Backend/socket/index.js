import { Op, where } from "sequelize";
import { conversation, conversation_members } from "../models/conversation.js";
import { mediaModel, messageModel } from "../models/message.js";
import { markPendingMessages } from "./markPendingMessages.js";
import { createUser } from "../models/userModel.js";
import { WithinConversation } from "../controllers/helpers/withinConversation.helper.js";

const onlineMembers = new Map();
let typingMembers = new Map();
let inChatUsers = new Map();



export const initialiseSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("user is connected", socket.id, socket.handshake.query.UserId);
    const userId = Number(socket.handshake.query.UserId);
    socket.join(userId);
    socket.on("join_conversation", async (conversationId) => {
      socket.join(`conversation${conversationId}`);
    });


    markPendingMessages(io, userId);


    if (!onlineMembers.has(userId)) {
      onlineMembers.set(userId, new Set());
    }

    onlineMembers.get(userId).add(socket.id);

    console.log(onlineMembers, "onlineeee");

    const currentOnlineMembers = [...onlineMembers.keys()];

    socket.emit("onlineUsers", {
      currentOnlineMembers,
      response: "All online Members",
    });

    socket.broadcast.emit("user-online", {
      userId,
      response: "Online User",
    });

    console.log(currentOnlineMembers, "Currrrrrr");

    socket.on(
      "send_message",
      WithinConversation(socket, async (data, callback) => {
        console.log(data, "ye data ayaaaaa");
        const conversationId = data.conversation_id;
        const message = data.message;
        const isGroup = data.isGroup;
        const senderId = userId;
        const media = data.media;


        console.log([...inChatUsers],"inchatttt")


        try {
          const savedMessage = await messageModel.create({
            senderId: userId,
            conversation_id: conversationId,
            message: message,
          });


          const date = new Date(savedMessage.createdAt);

          const [updatedConversation] = await conversation_members.increment({
            unread_count : 1
          },
            {

            where : {
              user_id : senderId,
              conversation_id : conversationId
            }
          })



          const [affectedrows] = await conversation.update( 
            {
              lastmessage: savedMessage.message,
              lastmessageDate: date
            },{
              where: {
                id: savedMessage.conversation_id,
              }
            }
          )

          if (affectedrows == 0) {
            socket.emit("error", {
              message: "Error occured",
              success: false,
            });
            return;
          }

          const members = await conversation_members.findAll({
            where: {
              conversation_id: data.conversation_id,
              user_id: {
                [Op.ne]: userId,
              },
              is_left: false,
            },
          });
          


           io.to(`conversation${conversationId}`).emit("update_Conversation", {
            conversationId : conversationId,
            lastmessage : savedMessage.message,
            lastmessageDate : date,
            members,
            senderId : userId
          });
          

          if (media.length > 0) {
            const mediaitems = media.map((item) => {
              return {
                resource_type: item.resource_type,
                url: item.url,
                messageId: savedMessage.id,
              };
            });

            await mediaModel.bulkCreate(mediaitems);
          }


          

          const receiverIds = members.map((item) => {
            return item.user_id;
          });


         
          let isReceiverOnline = false;
          let isReceiverInChat  = false;


          console.log(conversationId,"nnnfnfnifni")

          for (let i = 0; i < receiverIds.length; i++) {
            if (onlineMembers.has(Number(receiverIds[i]))) {
              isReceiverOnline = true;
            }
            
            if(inChatUsers.get(conversationId).has(Number(receiverIds[i]))){
              isReceiverInChat = true;  
            }

          }

          console.log([...inChatUsers],"chat usersssss");
          console.log(isReceiverInChat,"fjiffif");


          if(isReceiverInChat){
             await messageModel.update(
              { isSeen: true },
              {
                where: {
                  conversation_id: conversationId,
                },
              },
            );

            savedMessage.isSeen = true;
          }else if (isReceiverOnline) {
            await messageModel.update(
              { isDelivered: true },
              {
                where: {
                  conversation_id: conversationId,
                },
              },
            );

            savedMessage.isDelivered = true;
          }

            const messageWithReceiver = await messageModel.findOne({
            where: {
              id: savedMessage.id,
            },
            include: [
              {
                model: createUser,
                as: "sender",
                attributes : {
                  exclude : ["refreshtoken","password","createdAt","updatedAt"]
                  

                },
                // include : [
                //   {
                //     model : conversation,
                //     as : "conversations",
                //     // attributes : [],
                //     through : { model : conversation_members,
                //        where : {
                //       conversation_id : conversationId
                //     },
                //       attributes : ["user_id","conversation_id","unread_count"] }
                //   }
                // ]
              },
              {
                model: mediaModel,
                as: "media",
              },
             
            ],
          });



          receiverIds.forEach((receiverid) => {
            io.to(Number(receiverid)).emit("new_message", {
              data: messageWithReceiver,
              response: "Sent from backend",
            });
          });

          io.to(Number(userId)).emit("new_message", {
            data: messageWithReceiver,
            response: "Sent from backend",
          });
        } catch (error) {
          console.log(error, "error hai");
        }
      }),
    );

    socket.on(
      "edit_message",
      WithinConversation(socket,async (data, callback) => {
        console.log(data, "ifiofhfi");
        const { message, message_id, conversation_id } = data;

        try {
          if (message.trim() === "" || Number.isNaN(Number(message_id))) {
            socket.emit("error", {
              message: "Invalid Input",
            });
            return;
          }

          const affectedrows = await messageModel.update(
            {
              message: message,
              updatedAt: new Date(),
            },
            {
              where: {
                id: message_id,
              },
            },
          );

          const updatedMessage = await messageModel.findOne({
            where: {
              id: message_id,
            },
            include: {
              model: createUser,
              as: "sender",
            },
          });

          io.to(`conversation${conversation_id}`).emit("edited_message", {
            updatedMessage,
          });

          if (affectedrows[0] === 0) {
            socket.emit("error", {
              message: "Saving failed",
            });
          }
        } catch (err) {
          console.log(err, "ifjifj");

          socket.emit("error", {
            message: "Some socket error occured",
          });
        }
      }),
    );

    socket.on(
      "delete_message",
      WithinConversation(socket,async (data, callback) => {
        const messageId = data.deletedMessage.id;
        const conversationId = data.deletedMessage.conversation_id;

        try {
          const affectedrows = await messageModel.update(
            { isDeleted: true },
            {
              where: {
                id: messageId,
              },
            },
          );

          const deletedMessage = await messageModel.findOne({
            where: {
              id: messageId,
            },
            include: {
              model: createUser,
              as: "sender",
            },
          });

          if (affectedrows[0] == 0) {
            return res.status(400).json({
              message: "Some socket error occured",
              success: false,
            });
          }

          io.to(`conversation${conversationId}`).emit("deleted_message", {
            deletedMessage,
          });
        } catch (err) {
          return res.status(200).json({
            message: "Some socket error occured",
            sucess: false,
          });
        }
      }),
    );

    socket.on("typing", async (data) => {
      const conversationId = data.conversationId;
      const isGroup = data.isGroup;
      const userDetails = data.user;

      if (isGroup) {
        if (!typingMembers.has(conversationId)) {
          typingMembers.set(conversationId, new Map());
        }

        typingMembers.get(conversationId).set(userDetails.id, userDetails.name);
      }

      const payload = {};
      for (const [key, value] of typingMembers) {
        if (!payload[key]) {
          payload[key] = [];
        }

        for (const [innerkey, innerValue] of value) {
          payload[key].push({ userId: innerkey, name: innerValue });
        }
      }

      io.to(`conversation${conversationId}`).emit("typing", {
        conversationId,
        userId,
        typingMembers: typingMembers.size > 0 ? payload : [],
        isGroup: isGroup,
      });
    });

    socket.on("stop_typing", async (data) => {
      const conversationId = data.conversationId;
      const userDetails = data.user;

      console.log(conversationId, "conversationId");
      console.log(userId, "user id");

      for (const [MapconversationId, Members] of typingMembers) {
        if (conversationId == MapconversationId) {
          typingMembers.get(conversationId).delete(userDetails.id);
        }
      }

      const payload = {};
      for (const [key, value] of typingMembers) {
        if (!payload[key]) {
          payload[key] = [];
        }

        for (const [innerkey, innerValue] of value) {
          payload[key].push({ userId: innerkey, name: innerValue });
        }
      }

      console.log(payload, "fjifhf9ij");

      io.to(`conversation${conversationId}`).emit("stop_typing", {
        conversationId,
        userId,
        typingMembers: payload,
      });
    }); 



    socket.on("mark_seen", async (data) => {
      const conversationId = data.conversationId;

      if(!inChatUsers.has(conversationId)){
        inChatUsers.set(conversationId,new Set());
      }

      inChatUsers.get(conversationId).add(userId);

      console.log([...inChatUsers],"fufbfhffff")

      console.log(data, "user has seen the message");

      const Messages = await messageModel.findAll({
        where: {
          conversation_id: conversationId,
          senderId: {
            [Op.ne]: userId,
          },
          isSeen: false,
        },
      });


      const MarkMessages = await messageModel.update(
        {
          isSeen: true,
        },
        {
          where: {
            conversation_id: conversationId,
            senderId: {
              [Op.ne]: userId,
            },
            isSeen: false,
          },
        },
      );

      const [updated] = await conversation_members.update({
        unread_count : 0
      },
      {
        where : {
          user_id : {
          [Op.ne]: userId
          },
          conversation_id : conversationId
        }
      }
    ) 

   
    if(updated > 0 ){
      socket.emit("remove_unread_count",{
        conversationId,
      })
      
    }




      let markSeenSender = {};

    console.log(Messages,"messagesssssssssss")

    
      for (let Message of Messages) {
        if (!markSeenSender[Message.senderId]) {
          markSeenSender[Message.senderId] = [];
        }

        markSeenSender[Message.senderId].push(Message.id);
      }



      console.log(markSeenSender,"markkkkkkkkkkkk")
      
      for (const Sender in markSeenSender) {

        io.to(Number(Sender)).emit("seen_messages", {
          MessageIds: markSeenSender[Sender],

        });
      }
    });

    socket.on("leave_conversation",(selectedConversation)=>{
      const conversationId = selectedConversation;



      if(inChatUsers.has(conversationId)){

        const conversationSize = inChatUsers.get(conversationId);
        inChatUsers.get(conversationId).delete(userId);
        if(conversationSize.size == 0){
          inChatUsers.delete(conversationId);
        }

    }


    })



    socket.on("disconnect", (reason) => {
      socket.broadcast.emit("user-offline", {
        userId,
      });

      const isUserStillonApp = onlineMembers.get(userId);

      if (isUserStillonApp) {
        isUserStillonApp.delete(socket.id);
      }

      if (isUserStillonApp?.size == 0) {
        onlineMembers.delete(userId);
      }
    });
  });
};
