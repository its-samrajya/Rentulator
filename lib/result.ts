export type ActionSuccess<T> = {
  success: true;
  message?: string;
  data: T;
};

export type ActionFailure = {
  success: false;
  message?: string;
};

export type ActionResult<T = undefined> = ActionSuccess<T> | ActionFailure;

//success with data
export const ok = <T>(data: T, message?: string): ActionSuccess<T> => ({
  success: true,
  message,
  data,
});

//success with only message and no data
export const okMessage = (message: string): ActionSuccess<undefined> => ({
  success: true,
  data: undefined,
  message,
});

export const fail = (message: string): ActionFailure => ({
  success: false,
  message,
});
