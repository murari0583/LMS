import mongoose from "mongoose";

const MAX_RETRIES = 3;
const RETRY_INTERVAL = 5000; // 5 seconds

class DatabaseConnection {
  constructor() {
    this.retryCount = 0;
    this.isConnected = false;

    mongoose.set("strictQuery", true);

    mongoose.connection.on("connected", () => {
      console.log("MONGODB CONNECTED SUCCESSFULLY");
      this.isConnected = true;
    });

    mongoose.connection.on("error", (err) => {
      console.error("MONGODB CONNECTION ERROR:", err);
      this.isConnected = false;
    });

    mongoose.connection.on("disconnected", () => {
      console.log("MONGODB DISCONNECTED");
      this.isConnected = false;
      this.handleDisconnection()
      
    });

    process.on('SIGTERM', this.handleAppTermination.bind(this))
  }

  async connect() {
    if (!process.env.MONGO_URI) {
      throw new Error("MongoDB URI is not defined in environment variables");
    }

    const connectionOptions = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4
    };

    if (process.env.NODE_ENV === "development") {
      mongoose.set("debug", true);
    }

    try {
      await mongoose.connect(process.env.MONGO_URI, connectionOptions);
      this.retryCount = 0; // Reset retry count
    } catch (error) {
      console.error("Initial connection failed:", error);
      await this.handleConnectionError();
    }
  }

  async handleConnectionError() {
    if (this.retryCount < MAX_RETRIES) {
      this.retryCount++;
      console.log(`Retrying connection... attempt ${this.retryCount} of ${MAX_RETRIES}`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_INTERVAL));
      await this.connect();
    } else {
      console.error("Max retries reached. Could not connect to MongoDB.");
    }
  }

  async handleDisconnection(){
   if(!this.isConnected){
      console.log("Attempting to reconnected to mongodb..")
      this.connect()
   }
  }
  async handleAppTermination(){
   try{
      await mongoose .connection.close()
      console.log("Mongodb close throuh the termination")
      process.exit(0)


   } catch(erro){
      console.error('error during database disconnection',Error)
      process.exit(1)
   }
  }
  getConnectionstatus(){
   return{
      isconnected:this.isConnected,
      readyState: mongoose.connection.readyState,
      name:mongoose.connection.name,
      host:mongoose.connection.host
   }
  }

}

// create a single instance

const dbConnection = new DatabaseConnection()

export default DatabaseConnection;
export const getDbstatus=dbConnection.getConnectionstatus.bind(dbConnection)