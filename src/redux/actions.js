import { jwtDecode } from 'jwt-decode';
import api from '../utils/api/api';
import setAuthToken from '../utils/auth/setAuthToken';

export const TYPES = {
  GET_ERRORS: 'GET_ERRORS',
  SET_CURRENT_USER: 'SET_CURRENT_USER',
  SET_NEW_USERS: 'SET_NEW_USERS',
  SET_TOKEN: 'SET_TOKEN',
  SET_MESSAGE_STATUS: 'SET_MESSAGE_STATUS',
  SET_EDITING: 'SET_EDITING',
  SET_STATEMENT: 'SET_STATEMENT',
  SET_AUTH_LIST_DATA: 'SET_AUTH_LIST_DATA',
  SET_LIST_DATA: 'SET_LIST_DATA',
  SET_AFFINITIES: 'SET_AFFINITIES',
  SET_COMMENTS: 'SET_COMMENTS',
  SET_MOVIE: 'SET_MOVIE',
  SET_MOVIE_STATS: 'SET_MOVIE_STATS',
  SET_TOP_MOVIES_LIST: 'SET_TOP_MOVIES_LIST',
  SET_CURRENT_TOP_MOVIES: 'SET_CURRENT_TOP_MOVIES',
  SET_CURRENT_PAGE: 'SET_CURRENT_PAGE',
  SET_MOVIES_PER_PAGE: 'SET_MOVIES_PER_PAGE',
  SET_NUM_OF_PAGES: 'SET_NUM_OF_PAGES',
  DELETE_COMMENT: 'DELETE_COMMENT',
  SET_COMMENTS_LOADING: 'SET_COMMENTS_LOADING',
  SET_LIST_DATA_LOADING: 'SET_LIST_DATA_LOADING',
  SET_MOVIE_DETAILS_LOADING: 'SET_MOVIE_DETAILS_LOADING',
  SET_MOVIE_STATS_LOADING: 'SET_MOVIE_STATS_LOADING',
  SET_AFFINITIES_LOADING: 'SET_AFFINITIES_LOADING',
  ADD_TO_LIST: 'ADD_TO_LIST',
  REORDER_LIST: 'REORDER_LIST',
  DELETE_MOVIE: 'DELETE_MOVIE',
  DELETE_LIST: 'DELETE_LIST',
  CLEAR_DELETED_MOVIES: 'CLEAR_DELETED_MOVIES',
  CLEAR_ADDED_MOVIES: 'CLEAR_ADDED_MOVIES',
  RESET_LIST_ORDERING: 'RESET_LIST_ORDERING',
  CLEAR_ERRORS: 'CLEAR_ERRORS',
  SET_RESET_PASSWORD_SUCCESS: 'SET_RESET_PASSWORD_SUCCESS',
  SET_TOP_MOVIES_LOADING: 'SET_TOP_MOVIES_LOADING',
  SET_NEW_USERS_LOADING: 'SET_NEW_USERS_LOADING',
  SET_MOST_VISITED: 'SET_MOST_VISITED',
  SET_MOST_VISITED_LOADING: 'SET_MOST_VISITED_LOADING',
  SET_NOTIFICATIONS: 'SET_NOTIFICATIONS',
  SET_NOTIFICATIONS_LOADING: 'SET_NOTIFICATIONS_LOADING',
  MARK_ALL_NOTIFICATIONS_READ: 'MARK_ALL_NOTIFICATIONS_READ',
  MARK_NOTIFICATION_READ: 'MARK_NOTIFICATION_READ',
  SET_USER_PREFERENCES: 'SET_USER_PREFERENCES',
};

// action creators
export const setToken = decoded => {
  return {
    type: TYPES.SET_TOKEN,
    payload: decoded,
  };
};

export const setNewUsers = users => ({
  type: TYPES.SET_NEW_USERS,
  payload: {
    users,
  },
});

export const clearErrors = () => ({
  type: TYPES.CLEAR_ERRORS,
});

export const setEditing = bool => ({
  type: TYPES.SET_EDITING,
  payload: bool,
});

export const setStatement = text => ({
  type: TYPES.SET_STATEMENT,
  payload: text,
});

export const setAuthListData = listData => ({
  type: TYPES.SET_AUTH_LIST_DATA,
  payload: listData,
});

export const setListData = listData => ({
  type: TYPES.SET_LIST_DATA,
  payload: listData,
});

export const setComments = comments => ({
  type: TYPES.SET_COMMENTS,
  payload: comments,
});

export const setAffinities = affinities => ({
  type: TYPES.SET_AFFINITIES,
  payload: affinities,
});

export const setTopMoviesList = list => ({
  type: TYPES.SET_TOP_MOVIES_LIST,
  payload: list,
});

export const setMovie = movie => ({
  type: TYPES.SET_MOVIE,
  payload: movie,
});

export const setMovieStats = stats => ({
  type: TYPES.SET_MOVIE_STATS,
  payload: stats,
});

export const setListDataLoading = bool => ({
  type: TYPES.SET_LIST_DATA_LOADING,
  payload: bool,
});

export const setCommentsLoading = bool => ({
  type: TYPES.SET_COMMENTS_LOADING,
  payload: bool,
});

export const setMovieDetailsLoading = bool => ({
  type: TYPES.SET_MOVIE_DETAILS_LOADING,
  payload: bool,
});

export const setMovieStatsLoading = bool => ({
  type: TYPES.SET_MOVIE_STATS_LOADING,
  payload: bool,
});

export const setAffinitiesLoading = bool => ({
  type: TYPES.SET_AFFINITIES_LOADING,
  payload: bool,
});

export const setTopMoviesLoading = bool => ({
  type: TYPES.SET_TOP_MOVIES_LOADING,
  payload: bool,
});

export const setNewUsersLoading = bool => ({
  type: TYPES.SET_NEW_USERS_LOADING,
  payload: bool,
});

export const setCurrentPage = num => ({
  type: TYPES.SET_CURRENT_PAGE,
  payload: num,
});

export const setMoviesPerPage = num => ({
  type: TYPES.SET_MOVIES_PER_PAGE,
  payload: num,
});

// thunk actions

export const setMessageStatus = message => dispatch => {
  dispatch({
    type: TYPES.SET_MESSAGE_STATUS,
    payload: message,
  });
  // set state.open back to false
  setTimeout(
    () =>
      dispatch({
        type: TYPES.SET_MESSAGE_STATUS,
        payload: message,
      }),
    2400
  );
};

export const setCurrentUser = user => dispatch => {
  dispatch({
    type: TYPES.SET_CURRENT_USER,
    payload: user,
  });

  if (user.email) {
    dispatch(fetchListData(user.username, true));
  } else {
    // setCurrentUser is called on logout, user should be set to an empty object
    // if empty object, clear user data
    dispatch(
      setAuthListData({
        username: '',
        items: [],
        statement: '',
      })
    );
  }
};

export const postComment = comment => (dispatch, getState) => {
  const { username } = getState();
  // posting to mongodb, then fetching updated comments array to get mongo assigned ids on
  // movie objects for comment deletion accuracy
  api.comments.post
    .comment(comment)
    .then(({ data }) => {
      // different comment fetching depending on where the comment was made
      if (data.top_movies_list) {
        dispatch(fetchTopMoviesComments());
      } else if (data.movie_id) {
        dispatch(fetchMovieComments(data.movie_id));
      } else {
        dispatch(fetchComments(username));
      }
    })
    .catch(console.log);
};

export const deleteComment = id => dispatch => {
  dispatch({
    type: TYPES.DELETE_COMMENT,
    payload: id,
  });
  api.comments.remove
    .comment(id)
    .then(res => res.json)
    .catch(console.log);
};

export const registerUser = (userData, history) => dispatch => {
  api.users.post
    .newUser(userData)
    .then(() => {
      history.push('/login');
      dispatch(fetchNewUsers());
      dispatch(setEditing(true));
    })
    .catch(err => {
      dispatch({
        type: TYPES.GET_ERRORS,
        payload: err.response.data,
      });
    });
};

export const loginUser = (user, history) => dispatch => {
  api.users.post
    .login(user)
    .then(res => {
      const { token, user } = res.data;
      // set token in localStorage
      localStorage.setItem('jwtToken', token);
      // set token to be in all axios headers
      setAuthToken(token);
      // decode the token
      const decoded = jwtDecode(token);
      // set current user
      dispatch(setToken(decoded));
      // dispatch setUser
      dispatch(setCurrentUser(user));
      const from = history.location.state && history.location.state.from;
      history.push(from || '/profile');
    })
    .catch(err => {
      dispatch({
        type: TYPES.GET_ERRORS,
        payload: err.response.data,
      });
    });
};

export const fetchCurrentUser = () => dispatch => {
  api.users.get.currentUser().then(({ data }) => {
    dispatch(setCurrentUser(data.user));
  }).catch(err => {
    console.error('fetchCurrentUser failed:', err);
  });
};

export const setMostVisited = data => ({
  type: TYPES.SET_MOST_VISITED,
  payload: data,
});

export const setMostVisitedLoading = bool => ({
  type: TYPES.SET_MOST_VISITED_LOADING,
  payload: bool,
});

export const fetchMostVisited = limit => dispatch => {
  dispatch(setMostVisitedLoading(true));
  api.list.get.mostVisited(limit)
    .then(({ data }) => {
      dispatch(setMostVisited(data));
      dispatch(setMostVisitedLoading(false));
    })
    .catch(console.log);
};

export const fetchNewUsers = () => dispatch => {
  dispatch(setNewUsersLoading(true));
  api.users.get.newRegisters().then(({ data }) => {
    dispatch(setNewUsers(data));
    dispatch(setNewUsersLoading(false));
  });
};

export const recordVisit = username => () => {
  api.list.post.recordVisit(username).catch(console.log);
};

export const fetchListData = (username, isAuthUser) => (dispatch, getState) => {
  // ! also do a check so the fetch only happens once for an auth user,
  // ! no need to fetch everytime, their listData will persist in Redux user object
  const {
    user: { username: authUser },
  } = getState();
  dispatch(setListDataLoading(true));
  api.list.get.userList(username).then(({ data }) => {
    // ignore stale responses from a profile the user has already navigated away from;
    // skip this check for isAuthUser, since that call loads the logged-in user's own
    // list globally on login/page-load, regardless of which page they're currently on
    const currentPath = window.location.pathname;
    const isStillOnThisProfile =
      isAuthUser ||
      currentPath === `/profile/${username}` ||
      (username === authUser && currentPath === '/profile');
    if (!isStillOnThisProfile) {
      dispatch(setListDataLoading(false));
      return;
    }
    if (data) {
      const movieIds = data.items.map(item => item.id);
      dispatch(fetchAffinities(movieIds));
      if (username === authUser) {
        dispatch(setAuthListData(data));
      } else {
        dispatch(setListData(data));
      }
    } else {
      dispatch(setAffinities([]));
      dispatch(setAffinitiesLoading(false));
      if (username === authUser) {
        dispatch(
          setAuthListData({
            username,
            statement: '',
            items: [],
          })
        );
      } else {
        dispatch(
          setListData({
            username,
            statement: '',
            items: [],
          })
        );
      }
    }
    dispatch(setListDataLoading(false));
  });
};

export const fetchTopMoviesList = () => dispatch => {
  dispatch(setTopMoviesLoading(true));
  return api.movies.get.topMoviesList().then(({ data }) => {
    // filter movies without points
    const filteredMovies = data.filter(movie => movie.points);
    dispatch(setTopMoviesList(filteredMovies));
    dispatch(setCurrentTopMovies());
    dispatch(setTopMoviesLoading(false));
  });
};

export const fetchAffinities = movieIds => dispatch => {
  dispatch(setAffinitiesLoading(true));
  api.list.post.affinities(movieIds).then(({ data }) => {
    dispatch(setAffinities(data));
    dispatch(setAffinitiesLoading(false));
  });
};

export const fetchComments = username => dispatch => {
  dispatch(setCommentsLoading(true));
  api.comments.get
    .profileComments(username)
    .then(({ data }) => {
      if (data) {
        dispatch(setComments(data));
      } else {
        dispatch(setComments([]));
      }
      dispatch(setCommentsLoading(false));
    })
    .catch(console.log);
};

export const fetchMovieComments = movieId => dispatch => {
  dispatch(setCommentsLoading(true));
  api.comments.get
    .movieComments(movieId)
    .then(({ data }) => {
      if (data) {
        dispatch(setComments(data));
      } else {
        dispatch(setComments([]));
      }
      dispatch(setCommentsLoading(false));
    })
    .catch(console.log);
};

export const fetchTopMoviesComments = () => dispatch => {
  dispatch(setCommentsLoading(true));
  api.comments.get
    .topMoviesComments()
    .then(({ data }) => {
      if (data) {
        dispatch(setComments(data));
      } else {
        dispatch(setComments([]));
      }
      dispatch(setCommentsLoading(false));
    })
    .catch(console.log);
};

export const clearResetPasswordSuccess = () => ({
  type: TYPES.SET_RESET_PASSWORD_SUCCESS,
  payload: '',
});

export const forgotPassword = email => dispatch => {
  api.users.post
    .forgotPassword({ email })
    .then(() => {
      dispatch({
        type: TYPES.SET_RESET_PASSWORD_SUCCESS,
        payload: 'If that email is registered, reset instructions have been sent.',
      });
    })
    .catch(err => {
      dispatch({
        type: TYPES.GET_ERRORS,
        payload: err.response.data,
      });
    });
};

export const resetPassword = (token, passwordData, history) => dispatch => {
  api.users.post
    .resetPassword(token, passwordData)
    .then(() => {
      history.push('/login');
      dispatch(setMessageStatus('Password updated! Please log in.'));
    })
    .catch(err => {
      dispatch({
        type: TYPES.GET_ERRORS,
        payload: err.response.data,
      });
    });
};

export const logoutUser = history => dispatch => {
  // remove JWT token from localStorage
  localStorage.removeItem('jwtToken');
  // remove JWT token from axios Authorization headers
  setAuthToken(false);
  // set token back to empty object, passing in empty object will toggle isAuthenticated to false
  dispatch(setToken({}));
  // set current user back to empty object
  dispatch(setCurrentUser({}));
  dispatch(setEditing(false));
  if (history) {
    history.push('/');
  }
};

export const fetchMovie = id => dispatch => {
  dispatch(setMovieDetailsLoading(true));
  api.movies.get
    .movie(id)
    .then(
      ({
        data: {
          Title,
          Year,
          Poster,
          Director,
          Released,
          Country,
          imdbID,
          Runtime,
          Plot,
        },
      }) => {
        const movie = {
          title: Title,
          year: Year,
          poster: Poster,
          director: Director,
          release_date: Released,
          country: Country,
          imdbId: imdbID,
          runtime: Runtime,
          plot: Plot,
        };
        dispatch(setMovie(movie));
        dispatch(setMovieDetailsLoading(false));
      }
    )
    .catch(console.log);
};

// fetchs stats (# of voters, points, overallRanking, averageRanking) from database for a movie or movies
// and if update === true, do some math to update that movie or movies' stats and save to the database
export const fetchMovieStats = (movie, update) => async (
  dispatch,
  getState
) => {
  if (!getState().topMoviesList.length) {
    await dispatch(fetchTopMoviesList());
  }
  const { topMoviesList } = getState();
  // if movie is an object (single movie)
  if (!movie.length) {
    dispatch(setMovieStatsLoading(true));
    let overallRanking;
    const movieIdx = topMoviesList.findIndex(item => item.id === movie.id);
    if (movieIdx > -1) {
      overallRanking = movieIdx + 1;
    } else {
      overallRanking = '';
    }

    const { data: { voters, averageRanking, points } } = await api.movies.get.rankings(movie.id);
    dispatch(
      setMovieStats({
        voters: voters.reverse(),
        averageRanking,
        points,
        overallRanking,
      })
    );

    if (update) {
      const { id, title, year, director } = movie;
      dispatch(
        updateMovie({
          id,
          title,
          year,
          director,
          averageRanking,
          points,
          voters,
          overallRanking,
        })
      );
    }
    dispatch(setMovieStatsLoading(false));
  }
  // if multiple movies
  if (movie.length) {
    dispatch(setMovieStatsLoading(true));
    const movies = movie;
    movies.forEach(async movie => {
      // get movie's overallRanking by finding index in topMoviesList and adding 1
      const overallRanking =
        topMoviesList.findIndex(item => item.id === movie.id) + 1;
      // for each movie, get the rankings info from the database (averageRanking, points, voters)
      // voters is a list of movie voter objects with id, username, and rank
      const { data: { voters, averageRanking, points } } = await api.movies.get.rankings(movie.id);

      if (update) {
        await dispatch(
          setMovieStats({
            voters: voters.reverse(),
            averageRanking,
            points,
          })
        );
        // update topMoviesList and determine new overallRanking for movie
        const { id, title, year, director } = movie;
        await dispatch(
          updateMovie({
            id,
            title,
            year,
            director,
            averageRanking,
            points,
            voters: voters.reverse(),
            overallRanking,
          })
        );
      } else {
        await dispatch(
          setMovieStats({
            voters: voters.reverse(),
            averageRanking,
            points,
            overallRanking,
          })
        );
      }
      dispatch(setMovieStatsLoading(false));
    });
  }
};

export const addToList = (movie, post) => async (dispatch, getState) => {
  const {
    user: { username, statement, items },
  } = getState();

  // items is undefined while the user's list is still being fetched after
  // login/page-load (see SET_CURRENT_USER); bail instead of treating that
  // as an empty list, which would overwrite the real saved list on save
  if (!items) {
    dispatch(setMessageStatus('Still loading your list, please try again in a moment.'));
    return Promise.resolve(false);
  }

  const listContainsMovie = (list, movie) => {
    return list.map(item => item.title).includes(movie.title);
  };
  const listIsFull = list => {
    return list.length > 19;
  };

  if (listContainsMovie(items, movie)) {
    dispatch(setMessageStatus('Your list already contains this movie!'));
    return Promise.resolve(false);
  }
  if (listIsFull(items)) {
    dispatch(setMessageStatus('Your list already has 20 items!'));
    return Promise.resolve(false);
  }

  // imdbId or id because key is imdbId if movie is added from MoviePage, else key is id
  const { data } = await api.movies.get.movie(movie.imdbId || movie.id);
  const movieObj = {
    title: data.Title,
    year: data.Year,
    director: data.Director,
    id: data.imdbID,
  };

  await dispatch({
    type: TYPES.ADD_TO_LIST,
    payload: movieObj,
  });

  // destructuring items from getState() call again, and renaming to list
  // since items was destructured higher up in this function but it was
  // recently updated by the above dispatch of ADD_TO_LIST
  const { user: { items: list }} = getState();

  if (post) {
    const listObj = {
      username,
      items: list,
      statement,
    };
    api.list.put
      .saveList(username, listObj)
      .then(() => {
        dispatch(setMessageStatus('Movie successfully added!'));
      })
      .catch(console.log);
    dispatch(fetchMovieStats(movieObj, true));
  }
  return true;
};

export const orderList = (oldIndex, newIndex) => (dispatch, getState) => {
  dispatch({
    type: TYPES.REORDER_LIST,
    payload: {
      oldIndex,
      newIndex,
    },
  });
};

export const deleteMovie = movie => dispatch => {
  dispatch({
    type: TYPES.DELETE_MOVIE,
    payload: {
      movie,
    },
  });
};

export const clearDeletedMovies = () => ({
  type: TYPES.CLEAR_DELETED_MOVIES,
});

export const deleteList = movies => dispatch => {
  dispatch({
    type: TYPES.DELETE_LIST,
  });
  // recompute cached stats for every movie that was in the list, now that
  // this user's vote for each of them is gone
  if (movies && movies.length) {
    dispatch(fetchMovieStats(movies, true));
  }
};

export const clearAddedMovies = () => ({
  type: TYPES.CLEAR_ADDED_MOVIES,
});

export const resetListOrdering = () => ({
  type: TYPES.RESET_LIST_ORDERING,
});

// persists the current list edit (reorder/add/delete) and recomputes cached
// stats for every movie affected since the last save
export const saveUserList = () => async (dispatch, getState) => {
  const {
    user: { username, statement, items },
    listOrdering: { oldIndex, newIndex },
    deletedMovies,
    addedMovies,
  } = getState();

  try {
    await api.list.put.saveList(username, { username, items, statement });
    dispatch(setMessageStatus('Profile Updated'));
    dispatch(setEditing(false));

    // only recompute the reordered range if a reorder actually happened
    // this session; otherwise stale indices from an earlier session would
    // recompute an unrelated movie
    if (oldIndex !== null && newIndex !== null) {
      const startIdx = Math.min(oldIndex, newIndex);
      const endIdx = Math.max(oldIndex, newIndex) + 1;
      dispatch(fetchMovieStats(items.slice(startIdx, endIdx), true));
    }
    if (addedMovies.length) {
      dispatch(fetchMovieStats(addedMovies, true));
      dispatch(clearAddedMovies());
    }
    if (deletedMovies.length) {
      dispatch(fetchMovieStats(deletedMovies, true));
      dispatch(clearDeletedMovies());
    }
    dispatch(resetListOrdering());
  } catch (err) {
    dispatch(setMessageStatus('There was an error saving your profile'));
    console.error(err);
  }
};

// updates a movie's stats, which if successful, requires another fetch and
// calculation of what the new top movies are
export const updateMovie = movie => dispatch => {
  api.movies.put.movie(movie).then(() => {
    dispatch(fetchTopMoviesList());
  });
};

export const setNotifications = notifications => ({
  type: TYPES.SET_NOTIFICATIONS,
  payload: notifications,
});

export const setNotificationsLoading = bool => ({
  type: TYPES.SET_NOTIFICATIONS_LOADING,
  payload: bool,
});

export const fetchNotifications = () => dispatch => {
  dispatch(setNotificationsLoading(true));
  api.notifications.get
    .all()
    .then(({ data }) => {
      dispatch(setNotifications(data));
      dispatch(setNotificationsLoading(false));
    })
    .catch(err => {
      console.error('fetchNotifications failed:', err);
      dispatch(setNotificationsLoading(false));
    });
};

export const markAllNotificationsRead = () => dispatch => {
  dispatch({ type: TYPES.MARK_ALL_NOTIFICATIONS_READ });
  api.notifications.put.markAllRead().catch(console.error);
};

export const markNotificationRead = id => dispatch => {
  dispatch({ type: TYPES.MARK_NOTIFICATION_READ, payload: id });
  api.notifications.put.markRead(id).catch(console.error);
};

export const setUserPreferences = prefs => ({
  type: TYPES.SET_USER_PREFERENCES,
  payload: prefs,
});

export const fetchUserSettings = () => dispatch => {
  api.users.get
    .settings()
    .then(({ data }) => {
      dispatch(setUserPreferences({
        emailPreferences:    data.emailPreferences,
        inAppPreferences:    data.inAppPreferences,
        hideVisitCount:      data.hideVisitCount      ?? false,
        hideFromMostVisited: data.hideFromMostVisited ?? false,
      }));
    })
    .catch(console.error);
};

export const saveUserPreferences = prefs => dispatch => {
  dispatch(setUserPreferences(prefs));
  api.users.put
    .preferences(prefs)
    .catch(console.error);
};

export const setCurrentTopMovies = () => (dispatch, getState) => {
  const { moviesPerPage, currentPage, topMoviesList } = getState();
  const startIdx = moviesPerPage * (currentPage - 1);
  const endIdx = startIdx + moviesPerPage;
  const currentTopMovies = topMoviesList.slice(startIdx, endIdx);
  // determine # of pages
  const numOfPages = Math.ceil(topMoviesList.length / moviesPerPage);
  const pages = Array.from(Array(numOfPages + 1).keys()).slice(1);
  dispatch({
    type: TYPES.SET_CURRENT_TOP_MOVIES,
    payload: currentTopMovies,
  });
  dispatch({
    type: TYPES.SET_NUM_OF_PAGES,
    payload: pages,
  });
};
