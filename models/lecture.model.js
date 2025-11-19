 import mongoose from 'mongoose'

 const lectureSchema= new mongoose.Schema({

    title:{
        type:String,
        required:true,
        trim:true,
        maxLength:[100,]
    },
    description:{
        type:String,
        maxLength:[500],
    },
    videoUrl:{
        type:String,
        required:true,
    },
    duration:{
        type:Number,
        default:0,
    },
    publicId:{
        type:String,
        required:[true,"public id is require for manegment"]

    },
    isPreview:{
        type:Boolean,
        default:false
    },
    order:{

        type:Number,
        required:[true,"Lecture order is required"],


    }


 })


 lectureSchema.pre('save',function(next){
    if(this.duration){

        this.duration = Math.round(this.duration*100)/100;

    }
 })

 export const Lecture = mongoose.model("lecture",lectureSchema)