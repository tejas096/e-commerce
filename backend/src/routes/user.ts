import { Router } from "express";
import { tokenValidate } from "../middlewares/tokenValidate";
import { userController } from "../controllers/user";
import { isAdmin } from "../middlewares/isAdmin";

const router = Router();
router.use(tokenValidate);
router.get("/user", userController.getUser);
router.get("/allUsers", isAdmin, userController.getAllUsers);
    
export default router;
