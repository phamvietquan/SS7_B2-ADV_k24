import {useEffect, useState} from 'react';

const empty = {roomId: '1', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId, currentUser = 'Nam'}) {
  const [rooms, setRooms] = useState([]);
  const [colleagues, setColleagues] = useState([]);
  const [form, setForm] = useState({...empty, roomId: initialRoomId ? String(initialRoomId) : empty.roomId});
  const [bookForColleague, setBookForColleague] = useState(false);
  const [colleagueName, setColleagueName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({type: '', text: ''});

  useEffect(() => {
    if (initialRoomId) {
      setForm((prev) => ({...prev, roomId: String(initialRoomId)}));
    }
  }, [initialRoomId]);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => response.json())
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {});

    fetch('/api/bookings')
      .then((response) => response.json())
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        const names = Array.from(
          new Set(
            data
              .map((item) => item.owner)
              .filter((name) => name && name.toLowerCase() !== currentUser.toLowerCase()),
          ),
        );
        setColleagues(names);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [currentUser]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    const trimmedTitle = form.title.trim();
    const trimmedColleague = colleagueName.trim();

    if (!trimmedTitle) {
      setFeedback({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp'});
      return;
    }
    if (bookForColleague && !trimmedColleague) {
      setFeedback({type: 'error', text: 'Vui lòng nhập tên đồng nghiệp'});
      return;
    }
    if (bookForColleague && trimmedColleague.toLowerCase() === currentUser.toLowerCase()) {
      setFeedback({type: 'error', text: 'Vui lòng nhập tên đồng nghiệp khác với bạn'});
      return;
    }
    if (form.endTime <= form.startTime) {
      setFeedback({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu'});
      return;
    }

    const payload = {
      roomId: Number(form.roomId),
      owner: bookForColleague ? trimmedColleague : currentUser,
      bookedBy: bookForColleague ? currentUser : null,
      title: trimmedTitle,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
    };

    setSubmitting(true);
    setFeedback({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFeedback({type: 'error', text: result.error || 'Không thể đặt phòng'});
        return;
      }
      setFeedback({
        type: 'success',
        text: bookForColleague ? `Đã đặt phòng hộ ${trimmedColleague}` : 'Đã đặt phòng',
      });
      setForm((prev) => ({...prev, title: ''}));
      if (bookForColleague && !colleagues.includes(trimmedColleague)) {
        setColleagues((prev) => [...prev, trimmedColleague]);
      }
    } catch {
      setFeedback({type: 'error', text: 'Không thể kết nối máy chủ'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <label>
        Phòng
        <select {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <label className="checkbox-label">
        <input
          type="checkbox"
          className="checkbox-input"
          checked={bookForColleague}
          onChange={(event) => {
            setBookForColleague(event.target.checked);
            setFeedback({type: '', text: ''});
          }}
        />
        <span>Đặt hộ đồng nghiệp</span>
      </label>
      {bookForColleague && (
        <label>
          Tên đồng nghiệp
          <input
            type="text"
            list="colleague-suggestions"
            placeholder="Nhập tên đồng nghiệp (VD: Hà, Minh)"
            value={colleagueName}
            onChange={(event) => setColleagueName(event.target.value)}
          />
          <datalist id="colleague-suggestions">
            {colleagues.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </label>
      )}
      <label>
        Nội dung
        <input {...field('title')} placeholder="Nhập nội dung cuộc họp" />
      </label>
      <label>
        Ngày
        <input type="date" {...field('date')} />
      </label>
      <label>
        Từ
        <input type="time" {...field('startTime')} />
      </label>
      <label>
        Đến
        <input type="time" {...field('endTime')} />
      </label>
      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting ? 'Đang đặt...' : 'Đặt phòng'}
      </button>
      {feedback.text && <p className={`form-message ${feedback.type}`}>{feedback.text}</p>}
    </form>
  );
}
