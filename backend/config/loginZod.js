import z from "zod";

export const loginzod=z.object({
  email:z.string().trim().toLowerCase().pipe(
    z.email({message:"Invalid email address"})
  ),
  password:z.string().min(8,"password minimum length should be 8 character")
})