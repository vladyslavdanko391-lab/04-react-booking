import styles from "./BookingForm.module.css";
import type { Room } from "@/types/room";
import { z } from "zod";
import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { createBooking } from "@/services/bookingService";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";

const bookingSchema = z.object({
  name: z.string()
    .trim()
    .min(2, { error: "At least 2 characters" })
    .max(50, { error: "Up to 50 characters" }),

  phone: z.string().regex(/^\+380\d{9}$/, {
    error: "Use the format +380XXXXXXXXX",
  }),

  guests: z.coerce.number().min(1, {
    error: "At least 1 guest",
  }),

  roomId: z.string().min(1, { error: "Select a room" }),

  email: z.email({ error: "Enter a valid email" }).or(z.literal("")),

  date: z.string()
    .min(1, { error: "Select a date" })
    .refine(
      (date) => date >= new Date().toLocaleDateString("en-CA"),
      { error: "This date is in the past" }
    ),

  mealPlan: z.string().min(1, { error: "Choose a meal plan" }),

  extras: z.array(z.string()),

  comment: z.string().trim().max(200, {
    error: "Up to 200 characters",
  }),
});

export type BookingFormData = z.infer<typeof bookingSchema>;

type BookingFormProps = {
  rooms: Room[];
};

export function BookingForm({ rooms }: BookingFormProps) {
  "use no memo";

  const fieldId = useId();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: {
      errors,
      isSubmitting,
      isSubmitSuccessful,
    },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      roomId: "",
      name: "",
      phone: "",
      email: "",
      date: "",
      guests: 1,
      mealPlan: "",
      extras: [],
      comment: "",
    },
  });

  async function handleFormSubmit(data: BookingFormData) {
    try {
      const booking = await createBooking(data);

      toast.success(`Booking created: ${booking.name}, ${booking.date}`);
    } catch {
      setError("root", {
        type: "server",
        message: "Could not create the booking.",
      });
    }
  }

  useEffect(() => {
    if (isSubmitSuccessful) {
      reset();
    }
  }, [isSubmitSuccessful, reset]);
  return (
    <form className={styles.form} noValidate
      onSubmit={handleSubmit(handleFormSubmit)}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${fieldId}-room`}>
          Room
        </label>
        <select
          {...register("roomId")}
          className={styles.input}
          id={`${fieldId}-room`}
        >
          <option value="">Select a room</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} · up to {room.capacity} guests
            </option>
          ))}
        </select>
        {errors.roomId && (
          <p className={styles.error}>{errors.roomId.message}</p>
        )}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${fieldId}-name`}>
            Guest name
          </label>
          <input
            {...register("name")}
            className={styles.input}
            type="text"
            id={`${fieldId}-name`}
          />
          {errors.name && (
            <p className={styles.error}>{errors.name.message}</p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${fieldId}-phone`}>
            Phone
          </label>
          <input
            {...register("phone")}
            id={`${fieldId}-phone`}
            className={styles.input}
            type="tel"
            placeholder="+380671234567"
          />
          {errors.phone && (
            <p className={styles.error}>{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${fieldId}-email`}>
          Email (optional)
        </label>
        <input
          {...register("email")}
          className={styles.input}
          type="email"
          id={`${fieldId}-email`}
        />
        {errors.email && (
          <p className={styles.error}>{errors.email.message}</p>
        )}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${fieldId}-date`}>
            Check-in date
          </label>
          <input
            {...register("date")}
            className={styles.input}
            type="date"
            id={`${fieldId}-date`}
          />
          {errors.date && (
            <p className={styles.error}>{errors.date.message}</p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${fieldId}-guests`}>
            Guests
          </label>
          <input
            {...register("guests")}
            className={styles.input}
            type="number"
            id={`${fieldId}-guests`}
          />
          {errors.guests && (
            <p className={styles.error}>{errors.guests.message}</p>
          )}
        </div>
      </div>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Meal plan</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input {...register("mealPlan")} type="radio" value="room-only" />
            Room only
          </label>

          <label className={styles.option}>
            <input {...register("mealPlan")} type="radio" value="breakfast" />
            Breakfast
          </label>

          <label className={styles.option}>
            <input {...register("mealPlan")} type="radio" value="breakfast-dinner" />
            Breakfast and dinner
          </label>
        </div>
        {errors.mealPlan && (
          <p className={styles.error}>{errors.mealPlan.message}</p>
        )}
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Extras (optional)</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input {...register("extras")} type="checkbox" value="parking" />
            Parking
          </label>

          <label className={styles.option}>
            <input {...register("extras")} type="checkbox" value="baby-cot" />
            Baby cot
          </label>

          <label className={styles.option}>
            <input {...register("extras")} type="checkbox" value="late-check-in" />
            Late check-in
          </label>
        </div>
      </fieldset>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${fieldId}-comment`}>
          Comment (optional)
        </label>
        <textarea
          {...register("comment")}
          className={styles.textarea}
          id={`${fieldId}-comment`}
        />
        {errors.comment && (
          <p className={styles.error}>{errors.comment.message}</p>
        )}
      </div>

      {errors.root && (
        <p className={styles.formError}>
          {errors.root.message}
        </p>
      )}
      <button className={styles.button} type="submit"
        disabled={isSubmitting}>
        {isSubmitting ? "Booking..." : "Book"}
      </button>
    </form>
  );
}
