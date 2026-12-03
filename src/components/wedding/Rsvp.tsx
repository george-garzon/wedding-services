import RsvpForm from "@/components/rsvp-form";

export default function Rsvp() {
  return (
    <section id="rsvp" className="rsvp-section">
      <div className="w-layout-blockcontainer rsvp-container w-container">
        <div className="rsvp-block">
          <div className="rsvp-flex-1">
            <div className="rsvp-text-1">{"RSVP"}</div>
          </div>
          <div className="rsvp-inner-block">
            <div className="rsvp-text-3">{"We’d be honoured to have you join us. Please confirm your attendance and let us know if you have any dietary preferences."}</div>
            <RsvpForm />
          </div>
        </div>
      </div>
    </section>
  );
}
