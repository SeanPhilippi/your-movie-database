import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';

const linkifyMentions = text =>
  text.split(/(@\w+)/g).map((part, index) => {
    if (/^@\w+$/.test(part)) {
      const username = part.slice(1);
      return (
        <Link key={index} to={`/profile/${username}`} className='mention-link'>
          {part}
        </Link>
      );
    }
    return part;
  });

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;

const relativeFormat = new Intl.RelativeTimeFormat('en-US', { numeric: 'always' });
const shortFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });
const fullFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'long' });

const formatRelative = elapsedMs => {
  if (elapsedMs < MINUTE_MS) {
    return 'just now';
  }
  if (elapsedMs < HOUR_MS) {
    return relativeFormat.format(-Math.floor(elapsedMs / MINUTE_MS), 'minute');
  }
  if (elapsedMs < DAY_MS) {
    return relativeFormat.format(-Math.floor(elapsedMs / HOUR_MS), 'hour');
  }
  return relativeFormat.format(-Math.floor(elapsedMs / DAY_MS), 'day');
};

// older comments have no createdAt; an ObjectId's first 4 bytes are its creation time in seconds
const getCommentDate = (createdAt, id) => {
  if (createdAt) {
    return new Date(createdAt);
  }
  return new Date(parseInt(id.slice(0, 8), 16) * 1000);
};

const CommentDate = ({ createdAt, id }) => {
  const date = getCommentDate(createdAt, id);
  const elapsedMs = Date.now() - date.getTime();
  const isRecent = elapsedMs < WEEK_MS;

  return (
    <>
      {isRecent ? '' : 'on '}
      <time dateTime={date.toISOString()} title={fullFormat.format(date)}>
        {isRecent ? formatRelative(elapsedMs) : shortFormat.format(date)}
      </time>
    </>
  );
};

const Comment = ({
  user,
  comment: {
    // prettier-ignore
    author,
    createdAt,
    text,
    _id,
  },
  deleteComment,
  profileOwner,
}) => (
  <div className='border my-1 px-2 py-1 d-flex flex-column'>
    <div>
      <Link to={`/profile${author === user.username ? '' : `/${author}`}`}>
        {author}
      </Link>{' '}
      wrote <CommentDate createdAt={createdAt} id={_id} />
    </div>
    <p className='comment mt-2 mb-0'>{linkifyMentions(text)}</p>
    {(author === user.username || (profileOwner && user.username === profileOwner)) ? (
      <div
        className='comment-footer-auth text-right small'
        onClick={() => deleteComment(_id)}
      >
        <span className='delete-comment'>delete</span>
      </div>
    ) : (
      <div className='comment-footer' />
    )}
  </div>
);

Comment.propTypes = {
  comment: PropTypes.shape({
    author: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
    text: PropTypes.string.isRequired,
  }),
};

const mapStateToProps = state => ({
  user: state.user,
});

export default connect(mapStateToProps)(Comment);
