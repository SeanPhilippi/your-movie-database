import React, { PureComponent } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import MovieDetails from './MovieDetails';
import Comments from '../Comments';
import Rankings from './Rankings';
import MovieStats from './MovieStats';
import CardWrapper from '../HOCs/CardWrapper';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  fetchMovieComments,
  fetchMovie,
  fetchMovieStats,
  addToList,
} from '../../redux/actions';

class MoviePage extends PureComponent {
  componentDidMount() {
    this.fetchData(this.props.match.params.id);
  }

  componentDidUpdate(prevProps) {
    const { id } = this.props.match.params;
    if (id !== prevProps.match.params.id) {
      this.fetchData(id);
    }
  }

  fetchData = id => {
    const { fetchMovieComments, fetchMovie, fetchMovieStats } = this.props;
    fetchMovie(id);
    fetchMovieComments(id);
    fetchMovieStats({ id }, false);
  };

  handleAdd = (movie, post) => {
    const { isAuthenticated, addToList, history } = this.props;
    if (isAuthenticated) {
      addToList(movie, post);
    } else {
      history.push({ pathname: '/login', state: { from: history.location.pathname } });
    }
  };

  render() {
    const {
      comments,
      movieStatsLoading,
      movieDetailsLoading,
      movie,
      movie: { title },
      stats,
      stats: { voters },
    } = this.props;

    return (
      <div className='grid-container bg-light2 vw-95 w-md-100 mx-auto'>
        {/* Left Column */}
        <div className='bg-white pb-3 pb-md-0'>
          <div className='px-4 pt-2 pt-md-4 w-100'>
            <CardWrapper
              icon='film'
              rotate={-5}
              title='Movie Details'
              color='tan'
              marginTopVal='0'
            >
              <MovieDetails
                isLoading={movieDetailsLoading}
                movie={movie}
                handleAdd={() => this.handleAdd(movie, true)}
              />
              <MovieStats isLoading={movieStatsLoading} stats={stats} />
              {/* Review Box */}
              <div>
                <div className='font-weight-bold mt-2'>Reviews</div>
                <div>Currently there are no reviews for this movie.</div>
                <div>
                  <FontAwesomeIcon icon='chevron-right' /> &nbsp;
                  <a href='/reviews'>Click here to add a review.</a>
                </div>
              </div>
            </CardWrapper>
            {/* -------Rankings------- */}
            <CardWrapper icon='vote-yea' title='Rankings' color='tan'>
              <Rankings
                isLoading={movieStatsLoading}
                title={title}
                voters={voters}
              />
            </CardWrapper>
          </div>
        </div>
        {/* Right Column */}
        <div className='m-4 comments-column'>
          <CardWrapper
            icon='comments'
            title='comments'
            color='white'
            marginTopVal='0'
            fill
          >
            <Comments
              comments={comments}
            />
          </CardWrapper>
        </div>
      </div>
    );
  }
}

MoviePage.propTypes = {
  isAuthenticated: PropTypes.bool.isRequired,
  match: PropTypes.shape({
    params: PropTypes.shape({
      id: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  movie: PropTypes.shape({
    title: PropTypes.string,
  }),
  stats: PropTypes.shape({
    voters: PropTypes.array,
  }),
  fetchMovieComments: PropTypes.func.isRequired,
  fetchMovieStats: PropTypes.func.isRequired,
  fetchMovie: PropTypes.func.isRequired,
  comments: PropTypes.array,
  movieStatsLoading: PropTypes.bool,
  movieDetailsLoading: PropTypes.bool,
  addToList: PropTypes.func.isRequired,
};

const mapDispatchToProps = dispatch => ({
  addToList: (movie, post) => dispatch(addToList(movie, post)),
  fetchMovieComments: id => dispatch(fetchMovieComments(id)),
  fetchMovie: id => dispatch(fetchMovie(id)),
  fetchMovieStats: (movie, update) => dispatch(fetchMovieStats(movie, update)),
});

const mapStateToProps = state => ({
  isAuthenticated: state.isAuthenticated,
  movie: state.movie,
  movieDetailsLoading: state.movieDetailsLoading,
  movieStatsLoading: state.movieStatsLoading,
  comments: state.comments,
  stats: state.movieStats,
});

export default withRouter(
  connect(mapStateToProps, mapDispatchToProps)(MoviePage)
);
