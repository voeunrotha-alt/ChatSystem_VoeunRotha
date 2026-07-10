import Swal from 'sweetalert2';

export const LoadingModal = (text = 'Loading...') => {
  return Swal.fire({
    text: text,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
};

export const MessageModal = async (options, callback) => {
  return await Swal.fire({
    showConfirmButton: true,
    confirmButtonText: 'OK',
    timer: options.timer ?? 2000,
    timerProgressBar: true,
    ...options,
  }).then(async () => {
    if (typeof callback === 'function') {
      return await callback();
    }
  });
};

export const CloseModal = () => {
  return Swal.close();
};
