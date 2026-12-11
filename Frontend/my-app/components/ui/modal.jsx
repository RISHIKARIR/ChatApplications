import React from "react";

function CustomModal({ open, setOpen }) {
  if (open) {
    console.log("modal true");
}else{
      console.log("modal false");

  }

  return (
    <>
      {open && (
        <div
          onClick={() => {
            setOpen(false);
          }}
          className="fixed inset-0 z-50  px-4 "
        >
          <div
            className="absolute bottom-10 left-50 h-50 w-50 border border-border bg-background"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <p>Modalllllllll</p>

            <p></p>
            <p></p>
          </div>
        </div>
      )}
    </>
  );
}

export default CustomModal;
