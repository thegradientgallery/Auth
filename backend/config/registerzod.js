import z from "zod";

export const registerzod=z.object({
  name:z.string().min(2,"name should be atleast two character"),
  email:z.string().trim().toLowerCase().pipe(
    z.email({message:"Invalid email address"})
  ),
  password:z.string().min(8,"password minimum length should be 8 character")
})